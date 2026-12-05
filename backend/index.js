import dotenv from 'dotenv'
import { createHash, createHmac, randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto'
import express from 'express'
import { rateLimit } from 'express-rate-limit'
import mongoose from 'mongoose'
import nodemailer from 'nodemailer'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'

const backendDirectory = dirname(fileURLToPath(import.meta.url))
const projectDirectory = resolve(backendDirectory, '..')
dotenv.config({ path: resolve(projectDirectory, '.env.local') })

const requiredVariables = ['MONGODB_URI']
const missingVariables = requiredVariables.filter((name) => !process.env[name]?.trim())

if (missingVariables.length > 0) {
  console.error(
    `Missing ${missingVariables.join(', ')}. Copy .env.example to .env.local and configure the values.`,
  )
  process.exit(1)
}

const emailConfiguration = {
  user: process.env.SMTP_USER?.trim(),
  password: process.env.SMTP_PASS?.trim(),
  recipient: process.env.CONTACT_TO_EMAIL?.trim(),
}
const emailConfigured = Object.values(emailConfiguration).every(Boolean)
const partialEmailConfiguration = Object.values(emailConfiguration).some(Boolean) && !emailConfigured

if (partialEmailConfiguration) {
  console.warn('Email notifications are disabled because SMTP_USER, SMTP_PASS, and CONTACT_TO_EMAIL must all be configured.')
}

try {
  await mongoose.connect(process.env.MONGODB_URI)
  console.log('Connected to MongoDB.')
} catch (error) {
  console.error('Could not connect to MongoDB. Check MONGODB_URI and make sure MongoDB is running:', error)
  process.exit(1)
}

const contactMessageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, maxlength: 100 },
    email: { type: String, required: true, maxlength: 254 },
    message: { type: String, required: true, maxlength: 5000 },
  },
  { timestamps: true, versionKey: false },
)
contactMessageSchema.index({ createdAt: -1 })
const ContactMessage = mongoose.model('ContactMessage', contactMessageSchema)
const profilePhotoSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true },
    image: { type: Buffer, required: true },
    contentType: { type: String, enum: ['image/jpeg'], required: true },
  },
  { timestamps: true, versionKey: false },
)
const ProfilePhoto = mongoose.model('ProfilePhoto', profilePhotoSchema)
const adminSessionSchema = new mongoose.Schema(
  {
    tokenHash: { type: String, required: true, unique: true },
    expiresAt: { type: Date, required: true },
  },
  { versionKey: false },
)
adminSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 })
const AdminSession = mongoose.model('AdminSession', adminSessionSchema)
const adminSessionLifetimeMs = 60 * 60 * 1000
const chatSessionLifetimeMs = 12 * 60 * 60 * 1000
const chatInviteLifetimeMs = 24 * 60 * 60 * 1000
const chatOnlineWindowMs = 60 * 1000
const chatHeartbeatIntervalMs = 20 * 1000
const chatCallRingTimeoutMs = 45 * 1000
const maxChatPhotoBytes = 2 * 1024 * 1024
const maxChatMessageImageBytes = 2 * 1024 * 1024
const scrypt = promisify(scryptCallback)
const hasTurnUrl = Boolean(process.env.TURN_URL?.trim())
const hasTurnSharedSecret = Boolean(process.env.TURN_SHARED_SECRET?.trim())

if (hasTurnUrl !== hasTurnSharedSecret) {
  console.warn('TURN relay is disabled. Configure both TURN_URL and TURN_SHARED_SECRET.')
}

const chatMemberSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, lowercase: true, trim: true, maxlength: 30, unique: true },
    email: { type: String, trim: true, lowercase: true, maxlength: 254, select: false },
    displayName: { type: String, required: true, trim: true, maxlength: 80 },
    passwordHash: { type: String, required: true, select: false },
    isActive: { type: Boolean, default: true },
    lastSeenAt: { type: Date },
    activeCallId: { type: mongoose.Schema.Types.ObjectId },
    activeCallAt: { type: Date },
    hasPhoto: { type: Boolean, default: false },
    photo: { type: Buffer, select: false },
  },
  { timestamps: true, versionKey: false },
)
chatMemberSchema.index({ isActive: 1, displayName: 1 })
chatMemberSchema.index(
  { email: 1 },
  { unique: true, partialFilterExpression: { email: { $type: 'string' } } },
)
const ChatMember = mongoose.model('ChatMember', chatMemberSchema)

const chatInvitationSchema = new mongoose.Schema(
  {
    tokenHash: { type: String, required: true, unique: true },
    inviteeName: { type: String, required: true, trim: true, maxlength: 80 },
    expiresAt: { type: Date, required: true },
    usedAt: { type: Date },
  },
  { versionKey: false },
)
chatInvitationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 })
const ChatInvitation = mongoose.model('ChatInvitation', chatInvitationSchema)

const chatSessionSchema = new mongoose.Schema(
  {
    tokenHash: { type: String, required: true, unique: true },
    memberId: { type: mongoose.Schema.Types.ObjectId, ref: 'ChatMember', required: true },
    expiresAt: { type: Date, required: true },
  },
  { versionKey: false },
)
chatSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 })
const ChatSession = mongoose.model('ChatSession', chatSessionSchema)

const chatMessageSchema = new mongoose.Schema(
  {
    memberId: { type: mongoose.Schema.Types.ObjectId, ref: 'ChatMember', required: true },
    authorName: { type: String, required: true, maxlength: 80 },
    text: { type: String, default: '', trim: true, maxlength: 2000 },
    hasImage: { type: Boolean, default: false },
    image: { type: Buffer, select: false },
  },
  { timestamps: true, versionKey: false },
)
chatMessageSchema.index({ createdAt: -1 })
const ChatMessage = mongoose.model('ChatMessage', chatMessageSchema)

const chatReactionEmojis = ['👍', '❤️', '😂', '😮', '😢', '🙏']
const chatReactionSchema = new mongoose.Schema(
  {
    messageId: { type: mongoose.Schema.Types.ObjectId, ref: 'ChatMessage', required: true },
    memberId: { type: mongoose.Schema.Types.ObjectId, ref: 'ChatMember', required: true },
    emoji: { type: String, enum: chatReactionEmojis, required: true },
  },
  { timestamps: true, versionKey: false },
)
chatReactionSchema.index({ messageId: 1, memberId: 1 }, { unique: true })
chatReactionSchema.index({ messageId: 1, createdAt: 1 })
const ChatReaction = mongoose.model('ChatReaction', chatReactionSchema)

const chatFriendshipSchema = new mongoose.Schema(
  {
    memberLowId: { type: mongoose.Schema.Types.ObjectId, required: true },
    memberHighId: { type: mongoose.Schema.Types.ObjectId, required: true },
    requesterId: { type: mongoose.Schema.Types.ObjectId, ref: 'ChatMember', required: true },
    recipientId: { type: mongoose.Schema.Types.ObjectId, ref: 'ChatMember', required: true },
    status: { type: String, enum: ['pending', 'accepted'], default: 'pending', required: true },
  },
  { timestamps: true, versionKey: false },
)
chatFriendshipSchema.index({ memberLowId: 1, memberHighId: 1 }, { unique: true })
chatFriendshipSchema.index({ recipientId: 1, status: 1, createdAt: -1 })
const ChatFriendship = mongoose.model('ChatFriendship', chatFriendshipSchema)

async function getChatMessageReactions(messageIds) {
  if (!messageIds.length) return new Map()
  const records = await ChatReaction.find({ messageId: { $in: messageIds } })
    .select('messageId memberId emoji createdAt updatedAt')
    .populate({ path: 'memberId', select: 'displayName' })
    .lean()
  const reactionsByMessage = new Map()
  for (const record of records) {
    const messageId = record.messageId.toString()
    const member = record.memberId
    const reactions = reactionsByMessage.get(messageId) || []
    reactions.push({
      memberId: member?._id?.toString() || record.memberId?.toString() || '',
      memberName: member?.displayName || 'Former member',
      emoji: record.emoji,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    })
    reactionsByMessage.set(messageId, reactions)
  }
  return reactionsByMessage
}

const chatCallSchema = new mongoose.Schema(
  {
    callerId: { type: mongoose.Schema.Types.ObjectId, ref: 'ChatMember', required: true },
    calleeId: { type: mongoose.Schema.Types.ObjectId, ref: 'ChatMember', required: true },
    callerName: { type: String, required: true, maxlength: 80 },
    calleeName: { type: String, required: true, maxlength: 80 },
    callType: { type: String, enum: ['voice', 'video'], required: true },
    heldBy: { type: mongoose.Schema.Types.ObjectId, ref: 'ChatMember' },
    offer: { type: mongoose.Schema.Types.Mixed, required: true },
    answer: { type: mongoose.Schema.Types.Mixed },
    ringExpiresAt: { type: Date, required: true },
    status: {
      type: String,
      enum: ['ringing', 'accepted', 'rejected', 'cancelled', 'ended', 'failed', 'no-answer'],
      default: 'ringing',
      required: true,
    },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true, versionKey: false },
)
chatCallSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 })
chatCallSchema.index({ calleeId: 1, status: 1, createdAt: -1 })
const ChatCall = mongoose.model('ChatCall', chatCallSchema)

function credentialsMatch(supplied, configured) {
  const suppliedHash = createHash('sha256').update(supplied).digest()
  const configuredHash = createHash('sha256').update(configured).digest()
  return timingSafeEqual(suppliedHash, configuredHash)
}

function hashAdminToken(token) {
  return createHash('sha256').update(token).digest('hex')
}

async function hashChatPassword(password) {
  const salt = randomBytes(16).toString('hex')
  const key = await scrypt(password, salt, 64)
  return `scrypt$${salt}$${key.toString('hex')}`
}

async function verifyChatPassword(password, encodedHash) {
  const [algorithm, salt, encodedKey] = encodedHash.split('$')
  if (
    algorithm !== 'scrypt' ||
    !/^[a-f0-9]{32}$/.test(salt) ||
    !/^[a-f0-9]{128}$/.test(encodedKey)
  ) {
    return false
  }
  const expectedKey = Buffer.from(encodedKey, 'hex')
  const suppliedKey = await scrypt(password, salt, expectedKey.length)
  return timingSafeEqual(suppliedKey, expectedKey)
}

function isValidCallDescription(description, type) {
  return Boolean(
    description &&
    typeof description === 'object' &&
    description.type === type &&
    typeof description.sdp === 'string' &&
    description.sdp.length > 0 &&
    description.sdp.length <= 64 * 1024,
  )
}

async function clearExpiredCallLock(memberId) {
  const member = await ChatMember.findById(memberId).select('activeCallId activeCallAt').lean()
  if (!member?.activeCallId) return

  const activeCall = await ChatCall.exists({
    _id: member.activeCallId,
    $or: [
      { status: 'ringing', ringExpiresAt: { $gt: new Date() } },
      { status: 'accepted', expiresAt: { $gt: new Date() } },
    ],
  })
  if (!activeCall) {
    if (member.activeCallAt && Date.now() - member.activeCallAt.getTime() < chatCallRingTimeoutMs) return
    await ChatMember.updateOne(
      { _id: memberId, activeCallId: member.activeCallId },
      { $unset: { activeCallId: 1, activeCallAt: 1 } },
    )
  }
}

async function releaseCallLocks(callId) {
  await ChatMember.updateMany(
    { activeCallId: callId },
    { $unset: { activeCallId: 1, activeCallAt: 1 } },
  )
}

const smtpPort = Number(process.env.SMTP_PORT || 465)

if (emailConfigured && (!Number.isInteger(smtpPort) || smtpPort < 1 || smtpPort > 65535)) {
  console.error('SMTP_PORT must be a valid port number.')
  process.exit(1)
}

const transporter = emailConfigured
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: smtpPort,
      secure: smtpPort === 465,
      auth: {
        user: emailConfiguration.user,
        pass: emailConfiguration.password,
      },
    })
  : null

if (!emailConfigured) {
  console.warn('Email notifications are disabled. Configure SMTP_USER, SMTP_PASS, and CONTACT_TO_EMAIL in .env.local.')
}

const app = express()
const allowedCorsOrigins = new Set(
  (process.env.CORS_ORIGINS || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
)
app.use((request, response, next) => {
  const origin = request.get('origin')
  if (!origin || !allowedCorsOrigins.has(origin)) return next()

  response.set('Access-Control-Allow-Origin', origin)
  response.set('Access-Control-Allow-Headers', 'Authorization, Content-Type')
  response.set('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS')
  response.vary('Origin')
  if (request.method === 'OPTIONS') return response.sendStatus(204)
  return next()
})
const parseJson = (request, response, next) => {
  const isChatMessage = request.method === 'POST' && request.path === '/api/chat/messages'
  const isChatCall = request.path === '/api/chat/calls' || request.path.startsWith('/api/chat/calls/')
  express.json({ limit: isChatMessage ? '3mb' : isChatCall ? '200kb' : '10kb' })(request, response, (error) => {
    if (!error) return next()
    const status = error.status === 413 ? 413 : 400
    return response.status(status).json({
      message: status === 413 ? 'Request body is too large.' : 'Request body is invalid.',
    })
  })
}
app.use(parseJson)
app.get('/api/profile-photo', async (_request, response) => {
  try {
    const profilePhoto = await ProfilePhoto.findOne({ key: 'portfolio' })
      .select('image contentType')
      .lean()

    if (!profilePhoto) {
      return response.status(404).json({ message: 'No profile photo has been uploaded.' })
    }

    response.set('Cache-Control', 'no-store')
    return response.type(profilePhoto.contentType).send(profilePhoto.image)
  } catch (error) {
    console.error('Failed to load profile photo:', error)
    return response.status(500).json({ message: 'Could not load the profile photo.' })
  }
})
app.use(
  '/api/contact',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: process.env.NODE_ENV === 'production' ? 5 : 100,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (_request, response) => {
      response.status(429).json({ message: 'Too many messages. Please try again later.' })
    },
  }),
)

app.post(
  '/api/admin/login',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: process.env.NODE_ENV === 'production' ? 5 : 20,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (_request, response) => {
      response.status(429).json({ message: 'Too many sign-in attempts. Please try again later.' })
    },
  }),
  async (request, response) => {
    const adminUsername = process.env.ADMIN_USERNAME
    const adminPassword = process.env.ADMIN_PASSWORD
    if (!adminUsername || !adminPassword) {
      return response.status(503).json({
        code: 'ADMIN_NOT_CONFIGURED',
        message: 'Admin sign-in is not configured. Set ADMIN_USERNAME and ADMIN_PASSWORD in the project .env.local file.',
      })
    }

    const { username, password } = request.body ?? {}
    if (typeof username !== 'string' || typeof password !== 'string') {
      return response.status(400).json({ message: 'Enter your username and password.' })
    }

    const validUsername = credentialsMatch(username, adminUsername)
    const validPassword = credentialsMatch(password, adminPassword)
    if (!validUsername || !validPassword) {
      return response.status(401).json({ message: 'Username or password is incorrect.' })
    }

    const token = randomBytes(32).toString('base64url')
    try {
      await AdminSession.create({
        tokenHash: hashAdminToken(token),
        expiresAt: new Date(Date.now() + adminSessionLifetimeMs),
      })
      return response.json({ token })
    } catch (error) {
      console.error('Failed to create admin session:', error)
      return response.status(503).json({
        code: 'ADMIN_SESSION_UNAVAILABLE',
        message: 'Could not start an admin session.',
      })
    }
  },
)

app.use('/api/admin', async (request, response, next) => {
  const token = request.get('authorization')?.match(/^Bearer ([A-Za-z0-9_-]+)$/)?.[1]
  if (!token) {
    return response.status(401).json({ message: 'Please sign in to continue.' })
  }

  try {
    const session = await AdminSession.exists({
      tokenHash: hashAdminToken(token),
      expiresAt: { $gt: new Date() },
    })
    if (!session) return response.status(401).json({ message: 'Please sign in to continue.' })
    return next()
  } catch (error) {
    console.error('Failed to verify admin session:', error)
    return response.status(503).json({ message: 'Could not verify the admin session.' })
  }
})

app.post('/api/admin/logout', async (request, response) => {
  const token = request.get('authorization').match(/^Bearer ([A-Za-z0-9_-]+)$/)?.[1]
  try {
    await AdminSession.deleteOne({ tokenHash: hashAdminToken(token) })
    return response.status(200).json({ message: 'Signed out.' })
  } catch (error) {
    console.error('Failed to end admin session:', error)
    return response.status(503).json({ message: 'Could not end the admin session.' })
  }
})

app.get('/api/admin/messages', async (_request, response) => {
  try {
    const messages = await ContactMessage.find()
      .select('name email message createdAt')
      .sort({ createdAt: -1 })
      .limit(100)
      .lean()

    return response.json({
      messages: messages.map(({ _id, ...message }) => ({ id: _id.toString(), ...message })),
    })
  } catch (error) {
    console.error('Failed to load contact messages:', error)
    return response.status(500).json({ message: 'Could not load messages from MongoDB.' })
  }
})

app.get('/api/admin/chat-messages', async (_request, response) => {
  try {
    const messages = await ChatMessage.find()
      .select('memberId authorName text createdAt hasImage')
      .sort({ createdAt: -1, _id: -1 })
      .limit(100)
      .lean()
    const reactionsByMessage = await getChatMessageReactions(messages.map((message) => message._id))
    return response.json({
      messages: messages.map((message) => {
        const id = message._id.toString()
        return {
          id,
          authorName: message.authorName,
          text: message.text,
          hasImage: message.hasImage,
          createdAt: message.createdAt,
          reactions: reactionsByMessage.get(id) || [],
        }
      }),
    })
  } catch (error) {
    console.error('Failed to load team chat history for admin:', error)
    return response.status(500).json({ message: 'Could not load team chat history.' })
  }
})

app.get('/api/admin/chat-messages/:messageId/image', async (request, response) => {
  if (!mongoose.isValidObjectId(request.params.messageId)) {
    return response.status(400).json({ message: 'The message ID is invalid.' })
  }
  try {
    const message = await ChatMessage.findById(request.params.messageId)
      .select('hasImage +image')
      .lean()
    if (!message || !message.hasImage || !message.image) {
      return response.status(404).json({ message: 'The chat image was not found.' })
    }
    response.set('Cache-Control', 'no-store')
    return response.type('image/jpeg').send(message.image)
  } catch (error) {
    console.error('Failed to load team chat image for admin:', error)
    return response.status(500).json({ message: 'Could not load the chat image.' })
  }
})

app.delete('/api/admin/messages/:messageId', async (request, response) => {
  const { messageId } = request.params
  if (!mongoose.isValidObjectId(messageId)) {
    return response.status(400).json({ message: 'The message ID is invalid.' })
  }

  try {
    const deletedMessage = await ContactMessage.findByIdAndDelete(messageId)
    if (!deletedMessage) {
      return response.status(404).json({ message: 'The message was not found.' })
    }
    return response.json({ deleted: true })
  } catch (error) {
    console.error('Failed to delete contact message:', error)
    return response.status(500).json({ message: 'Could not delete the contact message.' })
  }
})

app.post('/api/admin/chat-invitations', async (request, response) => {
  const inviteeName = typeof request.body?.inviteeName === 'string'
    ? request.body.inviteeName.trim()
    : ''
  if (!inviteeName || inviteeName.length > 80) {
    return response.status(400).json({ message: 'Enter a name for the chat invitation.' })
  }

  const token = randomBytes(32).toString('base64url')
  const expiresAt = new Date(Date.now() + chatInviteLifetimeMs)
  try {
    await ChatInvitation.create({
      tokenHash: hashAdminToken(token),
      inviteeName,
      expiresAt,
    })
    return response.status(201).json({ token, expiresAt })
  } catch (error) {
    console.error('Failed to create chat invitation:', error)
    return response.status(503).json({ message: 'Could not create the chat invitation.' })
  }
})

const chatLoginRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: process.env.NODE_ENV === 'production' ? 5 : 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: (_request, response) => {
    response.status(429).json({ message: 'Too many chat sign-in attempts. Please try again later.' })
  },
})

app.post('/api/chat/register', chatLoginRateLimit, async (request, response) => {
  const invitationToken = typeof request.body?.invite === 'string' ? request.body.invite : ''
  const username = typeof request.body?.username === 'string'
    ? request.body.username.trim().toLowerCase()
    : ''
  const email = typeof request.body?.email === 'string'
    ? request.body.email.trim().toLowerCase()
    : ''
  const displayName = typeof request.body?.displayName === 'string'
    ? request.body.displayName.trim()
    : ''
  const password = typeof request.body?.password === 'string' ? request.body.password : ''

  if (
    !/^[A-Za-z0-9_-]{40,}$/.test(invitationToken) ||
    !/^[a-z0-9][a-z0-9._-]{2,29}$/.test(username) ||
    !email ||
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    !displayName ||
    displayName.length > 80 ||
    password.length < 12 ||
    password.length > 128
  ) {
    return response.status(400).json({
      message: 'Enter a valid invite, email, username, display name, and password (12–128 characters).',
    })
  }

  let invitation
  try {
    invitation = await ChatInvitation.findOneAndUpdate(
      {
        tokenHash: hashAdminToken(invitationToken),
        expiresAt: { $gt: new Date() },
        usedAt: { $exists: false },
      },
      { $set: { usedAt: new Date() } },
      { new: true },
    )
  } catch (error) {
    console.error('Failed to verify chat invitation:', error)
    return response.status(503).json({ message: 'Could not verify the chat invitation.' })
  }

  if (!invitation) {
    return response.status(401).json({ message: 'This invitation is invalid, expired, or already used.' })
  }

  let member
  try {
    member = await ChatMember.create({
      username,
      email,
      displayName,
      passwordHash: await hashChatPassword(password),
    })
  } catch (error) {
    if (error.code === 11000) {
      try {
        await ChatInvitation.updateOne(
          { _id: invitation._id, usedAt: invitation.usedAt },
          { $unset: { usedAt: 1 } },
        )
      } catch (releaseError) {
        console.error('Failed to release chat invitation after duplicate account details:', releaseError)
      }
      return response.status(409).json({ message: 'That username or email is already in use.' })
    }
    console.error('Failed to register chat member:', error)
    return response.status(503).json({ message: 'Could not finish chat registration.' })
  }

  const token = randomBytes(32).toString('base64url')
  try {
    await ChatSession.create({
      tokenHash: hashAdminToken(token),
      memberId: member._id,
      expiresAt: new Date(Date.now() + chatSessionLifetimeMs),
    })
    return response.status(201).json({
      token,
      member: {
        id: member._id.toString(),
        username: member.username,
        displayName: member.displayName,
        hasPhoto: member.hasPhoto,
      },
    })
  } catch (error) {
    console.error('Chat account was created but the session could not be started:', error)
    return response.status(503).json({
      message: 'Your account was created, but sign-in could not start. Please sign in with your new account.',
    })
  }
})

app.post('/api/chat/login', chatLoginRateLimit, async (request, response) => {
  const identifier = typeof request.body?.username === 'string'
    ? request.body.username.trim().toLowerCase()
    : ''
  const password = typeof request.body?.password === 'string' ? request.body.password : ''
  const isUsername = /^[a-z0-9][a-z0-9._-]{2,29}$/.test(identifier)
  const isEmail = identifier.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier)
  if ((!isUsername && !isEmail) || !password || password.length > 128) {
    return response.status(400).json({ message: 'Enter your username or email and password.' })
  }

  try {
    const member = await ChatMember.findOne({
      [isUsername ? 'username' : 'email']: identifier,
      isActive: true,
    }).select('+passwordHash +email')
    if (!member || !(await verifyChatPassword(password, member.passwordHash))) {
      return response.status(401).json({ message: 'Username or password is incorrect.' })
    }

    const token = randomBytes(32).toString('base64url')
    await ChatSession.create({
      tokenHash: hashAdminToken(token),
      memberId: member._id,
      expiresAt: new Date(Date.now() + chatSessionLifetimeMs),
    })
    return response.json({
      token,
      member: {
        id: member._id.toString(),
        username: member.username,
        displayName: member.displayName,
        hasPhoto: member.hasPhoto,
      },
    })
  } catch (error) {
    console.error('Failed to sign in chat member:', error)
    return response.status(503).json({ message: 'Could not sign in to the team chat.' })
  }
})

app.use('/api/chat', async (request, response, next) => {
  const token = request.get('authorization')?.match(/^Bearer ([A-Za-z0-9_-]+)$/)?.[1]
  if (!token) {
    return response.status(401).json({ message: 'Sign in to the team chat to continue.' })
  }

  try {
    const session = await ChatSession.findOne({
      tokenHash: hashAdminToken(token),
      expiresAt: { $gt: new Date() },
    }).lean()
    if (!session) return response.status(401).json({ message: 'Your chat session expired. Sign in again.' })
    const member = await ChatMember.findOne({ _id: session.memberId, isActive: true })
      .select('username displayName hasPhoto lastSeenAt')
      .lean()
    if (!member) {
      await ChatSession.deleteOne({ _id: session._id })
      return response.status(401).json({ message: 'This chat account is no longer active.' })
    }
    request.chatMember = member
    return next()
  } catch (error) {
    console.error('Failed to verify chat session:', error)
    return response.status(503).json({ message: 'Could not verify the chat session.' })
  }
})

app.use('/api/chat/calls', (_request, response, next) => {
  response.set('Cache-Control', 'no-store')
  return next()
})

app.post('/api/chat/logout', async (request, response) => {
  const token = request.get('authorization')?.match(/^Bearer ([A-Za-z0-9_-]+)$/)?.[1]
  try {
    await ChatSession.deleteOne({ tokenHash: hashAdminToken(token) })
    return response.json({ signedOut: true })
  } catch (error) {
    console.error('Failed to end chat session:', error)
    return response.status(503).json({ message: 'Could not end the chat session.' })
  }
})

app.post('/api/chat/heartbeat', async (request, response) => {
  try {
    await ChatMember.updateOne(
      { _id: request.chatMember._id, isActive: true },
      { $set: { lastSeenAt: new Date() } },
    )
    return response.json({ online: true, refreshAfterMs: chatHeartbeatIntervalMs })
  } catch (error) {
    console.error('Failed to update chat presence:', error)
    return response.status(503).json({ message: 'Could not update chat presence.' })
  }
})

app.post('/api/chat/friends', async (request, response) => {
  const recipientId = request.body?.memberId
  if (!mongoose.isValidObjectId(recipientId) || recipientId === request.chatMember._id.toString()) {
    return response.status(400).json({ message: 'Choose a valid team member.' })
  }

  try {
    const recipient = await ChatMember.findOne({ _id: recipientId, isActive: true }).select('_id').lean()
    if (!recipient) return response.status(404).json({ message: 'This team member is unavailable.' })

    const requesterId = request.chatMember._id
    const [memberLowId, memberHighId] = [requesterId, recipient._id]
      .sort((left, right) => left.toString().localeCompare(right.toString()))
    const existing = await ChatFriendship.findOne({ memberLowId, memberHighId })
    if (existing) {
      return response.status(409).json({ message: 'A friend request or friendship already exists.' })
    }

    const friendship = await ChatFriendship.create({
      memberLowId,
      memberHighId,
      requesterId,
      recipientId: recipient._id,
    })
    return response.status(201).json({ friendshipId: friendship._id.toString(), status: friendship.status })
  } catch (error) {
    if (error.code === 11000) {
      return response.status(409).json({ message: 'A friend request or friendship already exists.' })
    }
    console.error('Failed to send team chat friend request:', error)
    return response.status(503).json({ message: 'Could not send the friend request.' })
  }
})

app.patch('/api/chat/friends/:friendshipId', async (request, response) => {
  const { friendshipId } = request.params
  const { action } = request.body ?? {}
  if (!mongoose.isValidObjectId(friendshipId)) {
    return response.status(400).json({ message: 'The friend request identifier is invalid.' })
  }
  if (!['accept', 'decline', 'cancel', 'remove'].includes(action)) {
    return response.status(400).json({ message: 'Choose a valid friend request action.' })
  }

  try {
    const friendship = await ChatFriendship.findById(friendshipId)
    if (!friendship) return response.status(404).json({ message: 'This friend request no longer exists.' })

    const memberId = request.chatMember._id.toString()
    const requesterId = friendship.requesterId.toString()
    const recipientId = friendship.recipientId.toString()
    const isRecipient = recipientId === memberId
    const isRequester = requesterId === memberId
    const canAcceptOrDecline = friendship.status === 'pending' && isRecipient
    const canCancel = friendship.status === 'pending' && isRequester
    const canRemove = friendship.status === 'accepted' && (isRequester || isRecipient)

    if ((action === 'accept' || action === 'decline') && !canAcceptOrDecline) {
      return response.status(403).json({ message: 'Only the recipient can respond to this friend request.' })
    }
    if (action === 'cancel' && !canCancel) {
      return response.status(403).json({ message: 'Only the sender can cancel this pending request.' })
    }
    if (action === 'remove' && !canRemove) {
      return response.status(403).json({ message: 'You cannot remove this friendship.' })
    }

    if (action === 'decline' || action === 'cancel' || action === 'remove') {
      await friendship.deleteOne()
      return response.json({ removed: true })
    }

    friendship.status = 'accepted'
    await friendship.save()
    return response.json({ status: friendship.status })
  } catch (error) {
    console.error('Failed to update team chat friend request:', error)
    return response.status(503).json({ message: 'Could not update the friend request.' })
  }
})

app.get('/api/chat/ice-servers', (request, response) => {
  response.set('Cache-Control', 'no-store')
  const stunUrls = (process.env.CHAT_STUN_URL || 'stun:stun.l.google.com:19302')
    .split(',')
    .map((url) => url.trim())
    .filter(Boolean)
  const iceServers = stunUrls.length ? [{ urls: stunUrls }] : []
  const turnUrls = (process.env.TURN_URL || '').split(',').map((url) => url.trim()).filter(Boolean)
  const turnSecret = process.env.TURN_SHARED_SECRET?.trim()

  if (turnUrls.length && turnSecret) {
    const expiresAt = Math.floor(Date.now() / 1000) + 60 * 60
    const username = `${expiresAt}:${request.chatMember._id.toString()}`
    const credential = createHmac('sha1', turnSecret).update(username).digest('base64')
    iceServers.push({ urls: turnUrls, username, credential })
  }

  return response.json({ iceServers })
})

app.get('/api/chat/calls', async (request, response) => {
  try {
    const now = new Date()
    const calls = await ChatCall.find({
      $and: [
        { $or: [{ callerId: request.chatMember._id }, { calleeId: request.chatMember._id }] },
        {
          $or: [
            { status: 'ringing', ringExpiresAt: { $gt: now } },
            { status: 'accepted', expiresAt: { $gt: now } },
          ],
        },
      ],
    })
      .select('callerId calleeId callerName calleeName callType heldBy status createdAt')
      .sort({ createdAt: -1 })
      .limit(5)
      .lean()
    return response.json({
      calls: calls.map((call) => ({
        id: call._id.toString(),
        callerId: call.callerId.toString(),
        calleeId: call.calleeId.toString(),
        callerName: call.callerName,
        calleeName: call.calleeName,
        callType: call.callType,
        heldBy: call.heldBy?.toString() || null,
        status: call.status,
        createdAt: call.createdAt,
      })),
    })
  } catch (error) {
    console.error('Failed to load active chat calls:', error)
    return response.status(503).json({ message: 'Could not load active calls.' })
  }
})

app.post(
  '/api/chat/calls',
  rateLimit({
    windowMs: 60 * 1000,
    limit: 10,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (_request, response) => {
      response.status(429).json({ message: 'Too many calls. Please wait before trying again.' })
    },
  }),
  async (request, response) => {
    const calleeId = request.body?.recipientId
    const callType = request.body?.callType
    const offer = request.body?.offer
    if (
      !mongoose.isValidObjectId(calleeId) ||
      calleeId === request.chatMember._id.toString() ||
      !['voice', 'video'].includes(callType) ||
      !isValidCallDescription(offer, 'offer')
    ) {
      return response.status(400).json({ message: 'Choose a member and provide a valid call offer.' })
    }

    try {
      const callee = await ChatMember.findOne({ _id: calleeId, isActive: true })
        .select('displayName lastSeenAt')
        .lean()
      if (!callee || !callee.lastSeenAt || Date.now() - callee.lastSeenAt.getTime() > chatOnlineWindowMs) {
        return response.status(409).json({ code: 'RECIPIENT_OFFLINE', message: 'This member is offline.' })
      }

      await Promise.all([
        clearExpiredCallLock(request.chatMember._id),
        clearExpiredCallLock(callee._id),
      ])
      const callId = new mongoose.Types.ObjectId()
      const callerLock = await ChatMember.updateOne(
        { _id: request.chatMember._id, isActive: true, activeCallId: { $exists: false } },
        { $set: { activeCallId: callId, activeCallAt: new Date() } },
      )
      if (callerLock.modifiedCount !== 1) {
        return response.status(409).json({ code: 'CALL_BUSY', message: 'You are already in a call.' })
      }

      const calleeLock = await ChatMember.updateOne(
        { _id: callee._id, isActive: true, activeCallId: { $exists: false } },
        { $set: { activeCallId: callId, activeCallAt: new Date() } },
      )
      if (calleeLock.modifiedCount !== 1) {
        await releaseCallLocks(callId)
        return response.status(409).json({ code: 'CALL_BUSY', message: 'This member is already in a call.' })
      }

      const ringExpiresAt = new Date(Date.now() + chatCallRingTimeoutMs)
      try {
        await ChatCall.create({
          _id: callId,
          callerId: request.chatMember._id,
          calleeId: callee._id,
          callerName: request.chatMember.displayName,
          calleeName: callee.displayName,
          callType,
          offer,
          status: 'ringing',
          ringExpiresAt,
          expiresAt: new Date(ringExpiresAt.getTime() + 5 * 60 * 1000),
        })
      } catch (error) {
        await releaseCallLocks(callId)
        throw error
      }

      return response.status(201).json({ callId: callId.toString(), status: 'ringing' })
    } catch (error) {
      console.error('Failed to start chat voice call:', error)
      return response.status(503).json({ message: 'Could not start the voice call.' })
    }
  },
)

app.get('/api/chat/calls/:callId', async (request, response) => {
  if (!mongoose.isValidObjectId(request.params.callId)) {
    return response.status(400).json({ message: 'The call identifier is invalid.' })
  }

  try {
    const participantFilter = {
      _id: request.params.callId,
      $or: [{ callerId: request.chatMember._id }, { calleeId: request.chatMember._id }],
    }
    let call = await ChatCall.findOne(participantFilter).lean()
    if (!call) return response.status(404).json({ message: 'This call is no longer available.' })
    if (call.status === 'ringing' && call.ringExpiresAt <= new Date()) {
      const noAnswer = await ChatCall.findOneAndUpdate(
        { _id: call._id, status: 'ringing', ringExpiresAt: { $lte: new Date() } },
        {
          $set: {
            status: 'no-answer',
            expiresAt: new Date(Date.now() + 5 * 60 * 1000),
          },
        },
        { new: true, runValidators: true },
      )
      if (noAnswer) await releaseCallLocks(noAnswer._id)
      call = noAnswer || await ChatCall.findOne(participantFilter).lean()
    }
    if (!call) return response.status(404).json({ message: 'This call is no longer available.' })
    if (call.expiresAt <= new Date()) {
      return response.status(410).json({ message: 'This call has expired.' })
    }
    return response.json({
      call: {
        id: call._id.toString(),
        callerId: call.callerId.toString(),
        calleeId: call.calleeId.toString(),
        callerName: call.callerName,
        calleeName: call.calleeName,
        callType: call.callType || 'voice',
        heldBy: call.heldBy?.toString() || null,
        offer: call.offer,
        answer: call.answer || null,
        status: call.status,
      },
    })
  } catch (error) {
    console.error('Failed to load chat voice call:', error)
    return response.status(503).json({ message: 'Could not load the voice call.' })
  }
})

app.patch('/api/chat/calls/:callId', async (request, response) => {
  if (!mongoose.isValidObjectId(request.params.callId)) {
    return response.status(400).json({ message: 'The call identifier is invalid.' })
  }
  const action = request.body?.action
  const callId = new mongoose.Types.ObjectId(request.params.callId)
  const memberId = request.chatMember._id
  const now = new Date()
  let filter
  let status
  let expiresAt
  const update = {}
  let updateOperation

  if (action === 'accept') {
    if (!isValidCallDescription(request.body?.answer, 'answer')) {
      return response.status(400).json({ message: 'Provide a valid call answer.' })
    }
    filter = { _id: callId, calleeId: memberId, status: 'ringing', ringExpiresAt: { $gt: now } }
    status = 'accepted'
    expiresAt = new Date(now.getTime() + chatSessionLifetimeMs)
    update.answer = request.body.answer
  } else if (action === 'reject') {
    filter = { _id: callId, calleeId: memberId, status: 'ringing', ringExpiresAt: { $gt: now } }
    status = 'rejected'
    expiresAt = new Date(now.getTime() + 5 * 60 * 1000)
  } else if (action === 'cancel') {
    filter = { _id: callId, callerId: memberId, status: 'ringing', ringExpiresAt: { $gt: now } }
    status = 'cancelled'
    expiresAt = new Date(now.getTime() + 5 * 60 * 1000)
  } else if (action === 'end') {
    filter = {
      _id: callId,
      status: 'accepted',
      expiresAt: { $gt: now },
      $or: [{ callerId: memberId }, { calleeId: memberId }],
    }
    status = 'ended'
    expiresAt = new Date(now.getTime() + 5 * 60 * 1000)
  } else if (action === 'hold') {
    filter = {
      _id: callId,
      status: 'accepted',
      expiresAt: { $gt: now },
      heldBy: null,
      $or: [{ callerId: memberId }, { calleeId: memberId }],
    }
    updateOperation = { $set: { heldBy: memberId } }
  } else if (action === 'resume') {
    filter = {
      _id: callId,
      status: 'accepted',
      expiresAt: { $gt: now },
      heldBy: { $ne: null },
      $or: [{ callerId: memberId }, { calleeId: memberId }],
    }
    updateOperation = { $unset: { heldBy: 1 } }
  } else if (action === 'failed') {
    filter = {
      _id: callId,
      $or: [
        { callerId: memberId, status: 'ringing', ringExpiresAt: { $gt: now } },
        { calleeId: memberId, status: 'ringing', ringExpiresAt: { $gt: now } },
        { callerId: memberId, status: 'accepted', expiresAt: { $gt: now } },
        { calleeId: memberId, status: 'accepted', expiresAt: { $gt: now } },
      ],
    }
    status = 'failed'
    expiresAt = new Date(now.getTime() + 5 * 60 * 1000)
  } else {
    return response.status(400).json({ message: 'Choose a valid call action.' })
  }

  if (!updateOperation) {
    update.status = status
    update.expiresAt = expiresAt
    updateOperation = { $set: update }
  }

  try {
    const call = await ChatCall.findOneAndUpdate(filter, updateOperation, { new: true, runValidators: true })
    if (!call) return response.status(409).json({ message: 'This call has already changed or ended.' })
    if (['rejected', 'cancelled', 'ended', 'failed'].includes(status)) {
      await releaseCallLocks(call._id)
    }
    return response.json({
      callId: call._id.toString(),
      status: call.status,
      heldBy: call.heldBy?.toString() || null,
    })
  } catch (error) {
    console.error('Failed to update chat voice call:', error)
    return response.status(503).json({ message: 'Could not update the voice call.' })
  }
})

app.get('/api/chat/messages', async (_request, response) => {
  try {
    const [messages, members, friendships] = await Promise.all([
      ChatMessage.find()
        .select('memberId authorName text createdAt hasImage')
        .sort({ createdAt: -1 })
        .limit(100)
        .lean(),
      ChatMember.find({ isActive: true })
        .select('username displayName hasPhoto lastSeenAt')
        .sort({ displayName: 1 })
        .limit(100)
        .lean(),
      ChatFriendship.find({
        $or: [
          { requesterId: _request.chatMember._id },
          { recipientId: _request.chatMember._id },
        ],
      }).lean(),
    ])
    const friendshipByMember = new Map()
    for (const friendship of friendships) {
      const currentIsRequester = friendship.requesterId.equals(_request.chatMember._id)
      const otherMemberId = (currentIsRequester ? friendship.recipientId : friendship.requesterId).toString()
      friendshipByMember.set(otherMemberId, {
        id: friendship._id.toString(),
        status: friendship.status === 'accepted'
          ? 'friend'
          : currentIsRequester ? 'outgoing' : 'incoming',
      })
    }
    const reactionsByMessage = await getChatMessageReactions(messages.map((message) => message._id))
    const now = Date.now()
    return response.json({
      currentMember: {
        id: _request.chatMember._id.toString(),
        username: _request.chatMember.username,
        displayName: _request.chatMember.displayName,
        hasPhoto: _request.chatMember.hasPhoto,
      },
      members: members.map((member) => ({
        id: member._id.toString(),
        username: member.username,
        displayName: member.displayName,
        hasPhoto: member.hasPhoto,
        online: Boolean(member.lastSeenAt && now - member.lastSeenAt.getTime() <= chatOnlineWindowMs),
        friendship: friendshipByMember.get(member._id.toString()) || null,
      })),
      messages: messages.reverse().map((message) => ({
        id: message._id.toString(),
        memberId: message.memberId.toString(),
        authorName: message.authorName,
        text: message.text,
        createdAt: message.createdAt,
        imageUrl: message.hasImage ? `/api/chat/messages/${message._id.toString()}/image` : '',
        reactions: reactionsByMessage.get(message._id.toString()) || [],
      })),
    })
  } catch (error) {
    console.error('Failed to load team chat messages:', error)
    return response.status(503).json({ message: 'Could not load team chat messages.' })
  }
})

app.post(
  '/api/chat/messages',
  rateLimit({
    windowMs: 60 * 1000,
    limit: 30,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (_request, response) => {
      response.status(429).json({ message: 'You are sending messages too quickly. Please wait a moment.' })
    },
  }),
  async (request, response) => {
    const text = typeof request.body?.text === 'string' ? request.body.text.trim() : ''
    if (text.length > 2000) {
      return response.status(400).json({ message: 'Messages must be 2,000 characters or fewer.' })
    }

    let image
    if (request.body?.image !== undefined && request.body.image !== null) {
      const match = typeof request.body.image === 'string'
        ? request.body.image.match(/^data:image\/jpeg;base64,([A-Za-z0-9+/]+={0,2})$/)
        : null
      if (!match) return response.status(400).json({ message: 'Attach a valid JPEG image.' })
      if (match[1].length > Math.ceil(maxChatMessageImageBytes * 4 / 3) + 4) {
        return response.status(413).json({ message: 'Chat images must be 2 MB or smaller.' })
      }
      image = Buffer.from(match[1], 'base64')
      if (image.length > maxChatMessageImageBytes) {
        return response.status(413).json({ message: 'Chat images must be 2 MB or smaller.' })
      }
      if (
        image.length < 4 ||
        image[0] !== 0xff ||
        image[1] !== 0xd8 ||
        image[2] !== 0xff ||
        image[image.length - 2] !== 0xff ||
        image[image.length - 1] !== 0xd9
      ) {
        return response.status(400).json({ message: 'Attach a valid JPEG image.' })
      }
    }

    if (!text && !image) {
      return response.status(400).json({ message: 'Write a message or attach an image.' })
    }

    try {
      const message = await ChatMessage.create({
        memberId: request.chatMember._id,
        authorName: request.chatMember.displayName,
        text,
        hasImage: Boolean(image),
        image,
      })
      return response.status(201).json({
        message: {
          id: message._id.toString(),
          memberId: request.chatMember._id.toString(),
          authorName: message.authorName,
          text: message.text,
          createdAt: message.createdAt,
          imageUrl: message.hasImage ? `/api/chat/messages/${message._id.toString()}/image` : '',
          reactions: [],
        },
      })
    } catch (error) {
      console.error('Failed to save team chat message:', error)
      return response.status(503).json({ message: 'Could not save your chat message.' })
    }
  },
)

app.patch(
  '/api/chat/messages/:messageId/reaction',
  rateLimit({
    windowMs: 60 * 1000,
    limit: 60,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (_request, response) => {
      response.status(429).json({ message: 'You are reacting too quickly. Please wait a moment.' })
    },
  }),
  async (request, response) => {
    if (!mongoose.isValidObjectId(request.params.messageId)) {
      return response.status(400).json({ message: 'The message ID is invalid.' })
    }
    const emoji = request.body?.emoji
    if (emoji !== null && !chatReactionEmojis.includes(emoji)) {
      return response.status(400).json({ message: 'Choose a supported message reaction.' })
    }

    try {
      const messageId = new mongoose.Types.ObjectId(request.params.messageId)
      const messageExists = await ChatMessage.exists({ _id: messageId })
      if (!messageExists) return response.status(404).json({ message: 'This chat message no longer exists.' })
      const reactionFilter = { messageId, memberId: request.chatMember._id }
      if (emoji === null) {
        await ChatReaction.deleteOne(reactionFilter)
      } else {
        try {
          await ChatReaction.findOneAndUpdate(
            reactionFilter,
            { $set: { emoji } },
            { upsert: true, new: true, runValidators: true },
          )
        } catch (error) {
          if (error.code !== 11000) throw error
          await ChatReaction.updateOne(reactionFilter, { $set: { emoji } }, { runValidators: true })
        }
      }

      const reactionsByMessage = await getChatMessageReactions([messageId])
      return response.json({ reactions: reactionsByMessage.get(messageId.toString()) || [] })
    } catch (error) {
      console.error('Failed to update team chat message reaction:', error)
      return response.status(503).json({ message: 'Could not update the message reaction.' })
    }
  },
)

app.get('/api/chat/messages/:messageId/image', async (request, response) => {
  if (!mongoose.isValidObjectId(request.params.messageId)) {
    return response.status(400).json({ message: 'The message ID is invalid.' })
  }

  try {
    const message = await ChatMessage.findById(request.params.messageId).select('+image')
    if (!message?.hasImage || !message.image) {
      return response.status(404).json({ message: 'No image was found for this message.' })
    }
    response.set('Cache-Control', 'private, max-age=300')
    return response.type('image/jpeg').send(message.image)
  } catch (error) {
    console.error('Failed to load chat message image:', error)
    return response.status(503).json({ message: 'Could not load the chat image.' })
  }
})

app.put(
  '/api/chat/profile-photo',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (_request, response) => {
      response.status(429).json({ message: 'Too many profile photo uploads. Please try again later.' })
    },
  }),
  (request, response, next) => {
    express.raw({ type: 'image/jpeg', limit: maxChatPhotoBytes })(request, response, (error) => {
      if (!error) return next()
      if (error.type === 'entity.too.large') {
        return response.status(413).json({ message: 'The profile photo must be 2 MB or smaller.' })
      }
      return response.status(400).json({ message: 'The profile photo could not be read.' })
    })
  },
  async (request, response) => {
    const image = request.body
    if (
      !Buffer.isBuffer(image) ||
      image.length < 4 ||
      image[0] !== 0xff ||
      image[1] !== 0xd8 ||
      image[2] !== 0xff ||
      image[image.length - 2] !== 0xff ||
      image[image.length - 1] !== 0xd9
    ) {
      return response.status(400).json({ message: 'Upload a valid JPEG profile photo.' })
    }

    try {
      await ChatMember.updateOne(
        { _id: request.chatMember._id, isActive: true },
        { $set: { photo: image, hasPhoto: true } },
      )
      return response.json({ saved: true })
    } catch (error) {
      console.error('Failed to save chat profile photo:', error)
      return response.status(503).json({ message: 'Could not save the profile photo.' })
    }
  },
)

app.get('/api/chat/members/:memberId/photo', async (request, response) => {
  if (!mongoose.isValidObjectId(request.params.memberId)) {
    return response.status(400).json({ message: 'The member ID is invalid.' })
  }

  try {
    const member = await ChatMember.findOne({
      _id: request.params.memberId,
      isActive: true,
      hasPhoto: true,
    }).select('+photo')
    if (!member?.photo) return response.status(404).json({ message: 'No profile photo was found.' })
    response.set('Cache-Control', 'private, max-age=300')
    return response.type('image/jpeg').send(member.photo)
  } catch (error) {
    console.error('Failed to load chat profile photo:', error)
    return response.status(503).json({ message: 'Could not load the profile photo.' })
  }
})

app.put(
  '/api/admin/profile-photo',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: process.env.NODE_ENV === 'production' ? 5 : 100,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (_request, response) => {
      response.status(429).json({ message: 'Too many photo uploads. Please try again later.' })
    },
  }),
  (request, response, next) => {
    express.raw({ type: 'image/jpeg', limit: '2mb' })(request, response, (error) => {
      if (!error) return next()
      if (error.type === 'entity.too.large') {
        return response.status(413).json({ message: 'The photo must be 2 MB or smaller.' })
      }
      return response.status(400).json({ message: 'The uploaded photo could not be read.' })
    })
  },
  async (request, response) => {
    const image = request.body
    if (
      !Buffer.isBuffer(image) ||
      image.length < 4 ||
      image[0] !== 0xff ||
      image[1] !== 0xd8 ||
      image[2] !== 0xff ||
      image[image.length - 2] !== 0xff ||
      image[image.length - 1] !== 0xd9
    ) {
      return response.status(400).json({ message: 'Upload a valid JPEG photo.' })
    }

    try {
      await ProfilePhoto.findOneAndUpdate(
        { key: 'portfolio' },
        { key: 'portfolio', image, contentType: 'image/jpeg' },
        { upsert: true, new: true, runValidators: true },
      )
      return response.json({ saved: true })
    } catch (error) {
      console.error('Failed to save profile photo to MongoDB:', error)
      return response.status(503).json({ message: 'Could not save the profile photo to MongoDB.' })
    }
  },
)

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok' })
})

app.get('/api/ready', (_request, response) => {
  if (mongoose.connection.readyState !== 1) {
    return response.status(503).json({ status: 'unavailable' })
  }
  return response.json({ status: 'ok' })
})

app.post('/api/contact', async (request, response) => {
  const { name, email, message } = request.body ?? {}

  if (
    typeof name !== 'string' ||
    typeof email !== 'string' ||
    typeof message !== 'string' ||
    !name.trim() ||
    !email.trim() ||
    !message.trim()
  ) {
    return response.status(400).json({ message: 'Enter your name, a valid email, and a message.' })
  }

  const trimmedName = name.trim()
  const trimmedEmail = email.trim()
  const trimmedMessage = message.trim()

  if (
    trimmedName.length > 100 ||
    trimmedEmail.length > 254 ||
    trimmedMessage.length > 5000 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)
  ) {
    return response.status(400).json({ message: 'Check the form fields and try again.' })
  }

  try {
    await ContactMessage.create({
      name: trimmedName,
      email: trimmedEmail,
      message: trimmedMessage,
    })
  } catch (error) {
    console.error('Failed to save contact message to MongoDB:', error)
    return response.status(503).json({
      message: 'Message not sent: MongoDB could not save it. Check that MongoDB is running.',
    })
  }

  if (!transporter) {
    return response.status(201).json({
      saved: true,
      emailSent: false,
      message: 'Message was received and saved, but email notifications are not configured.',
    })
  }

  try {
    await transporter.sendMail({
      from: emailConfiguration.user,
      to: emailConfiguration.recipient,
      replyTo: trimmedEmail,
      subject: `Portfolio message from ${trimmedName}`,
      text: trimmedMessage,
    })

    return response.status(201).json({
      saved: true,
      emailSent: true,
      message: 'Message sent successfully!',
    })
  } catch (error) {
    console.error('Contact email delivery failed:', error)
    return response.status(201).json({
      saved: true,
      emailSent: false,
      message: 'Message was received and saved, but the email notification could not be delivered.',
    })
  }
})

const port = Number(process.env.PORT || 3001)

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  console.error('PORT must be a valid port number.')
  process.exit(1)
}

app.listen(port).on('listening', () => {
  console.log(`Backend listening at http://localhost:${port}`)
}).on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`Port ${port} is already in use. Close the other backend process or set PORT to a free port.`)
  } else {
    console.error('Could not start the backend server:', error)
  }
  process.exit(1)
})
