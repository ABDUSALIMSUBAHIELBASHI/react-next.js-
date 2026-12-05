import { useCallback, useEffect, useRef, useState } from 'react'
import { apiUrl } from './apiUrl'

const chatReactionEmojis = ['👍', '❤️', '😂', '😮', '😢', '🙏']

const chatText = {
  en: {
    title: 'PharmacyElaf Team',
    subtitle: 'Private group chat',
    intro: 'A private place for invited team members, family, and friends to keep in touch.',
    joinTitle: 'Join the team chat',
    loginTitle: 'Welcome back',
    displayName: 'Your name',
    email: 'Email',
    username: 'Username',
    usernameOrEmail: 'Username or email',
    password: 'Password',
    showPassword: 'Show password',
    hidePassword: 'Hide password',
    passwordHelp: 'Use at least 12 characters.',
    join: 'Create account',
    signIn: 'Sign in',
    signingIn: 'Connecting…',
    alreadyMember: 'Already invited and registered?',
    messagePlaceholder: 'Write a message…',
    attachImage: 'Attach image',
    removeImage: 'Remove image',
    imageTooLarge: 'Choose a JPEG image smaller than 2 MB.',
    sharedImage: 'Shared image',
    send: 'Send',
    sending: 'Sending…',
    messages: 'Messages',
    members: 'People',
    addFriend: 'Add friend',
    requestSent: 'Request sent',
    cancelRequest: 'Cancel request',
    acceptRequest: 'Accept',
    declineRequest: 'Decline',
    removeFriend: 'Remove friend',
    friends: 'Friends',
    friendRequestSent: 'Friend request sent.',
    friendRequestAccepted: 'Friend request accepted.',
    friendRequestDeclined: 'Friend request declined.',
    friendRequestCancelled: 'Friend request cancelled.',
    friendRemoved: 'Friend removed.',
    online: 'online',
    offline: 'offline',
    noMessages: 'No messages yet. Start the conversation.',
    loading: 'Connecting to the chat…',
    connectionOnline: 'Connected',
    connectionOffline: 'Connection interrupted. Reconnecting…',
    back: 'Back to portfolio',
    signOut: 'Sign out',
    updatePhoto: 'Update photo',
    photoSaved: 'Profile photo saved.',
    photoError: 'Could not save your photo. Choose a JPEG image smaller than 2 MB.',
    invalidInvite: 'This invitation is invalid, expired, or already used.',
    passwordMismatch: 'Choose a password with at least 12 characters.',
    requestError: 'The request could not be completed. Please try again.',
    invalidResponse: 'The server returned an unexpected response. Check that the backend is running, then use a fresh invitation from the admin dashboard.',
    registrationResponseInvalid: 'The server did not start your chat session. Try signing in with your new account or request a fresh invitation.',
    sessionExpired: 'Your chat session expired. Please sign in again.',
    emptyMessage: 'Write a message before sending.',
    chatAlt: 'Team chat',
    whatsapp: 'WhatsApp',
    whatsappMessage: 'Hello, I am reaching out from the team chat.',
    reactions: 'Reactions',
    reactWith: 'React',
    imageAttachment: 'Image attachment',
    voiceCall: 'Voice call',
    videoCall: 'Video call',
    calling: 'Calling…',
    incomingCall: 'Incoming voice call',
    incomingVideoCall: 'Incoming video call',
    connectingCall: 'Connecting call…',
    connectingVideoCall: 'Connecting video call…',
    activeCall: 'Voice call in progress',
    activeVideoCall: 'Video call in progress',
    noAnswer: 'No answer',
    yourVideo: 'Your camera',
    remoteVideo: 'Other member’s camera',
    answerCall: 'Answer',
    declineCall: 'Decline',
    cancelCall: 'Cancel call',
    endCall: 'End call',
    holdCall: 'Hold',
    resumeCall: 'Resume',
    callOnHold: 'Call on hold',
    youPutCallOnHold: 'You placed this call on hold.',
    peerPutCallOnHold: 'The other member placed this call on hold.',
    muteMicrophone: 'Mute mic',
    unmuteMicrophone: 'Unmute mic',
    turnCameraOff: 'Turn camera off',
    turnCameraOn: 'Turn camera on',
    chooseSpeaker: 'Choose speaker',
    useSpeaker: 'Use selected speaker',
    useDefaultAudio: 'Use default audio',
    speakerOutputUnsupported: 'Speaker selection is not supported by this browser; audio is using the default output.',
    speakerOutputFailed: 'Could not change the audio output. Check browser permissions and try again.',
    callErrorTitle: 'Call unavailable',
    callFailed: "Couldn't place call. Make sure your device has an internet connection and try again.",
    ok: 'OK',
  },
  ar: {
    title: 'فريق PharmacyElaf',
    subtitle: 'دردشة جماعية خاصة',
    intro: 'مساحة خاصة لأعضاء الفريق المدعوين والعائلة والأصدقاء للتواصل.',
    joinTitle: 'انضم إلى دردشة الفريق',
    loginTitle: 'مرحبًا بعودتك',
    displayName: 'اسمك',
    email: 'البريد الإلكتروني',
    username: 'اسم المستخدم',
    usernameOrEmail: 'اسم المستخدم أو البريد الإلكتروني',
    password: 'كلمة المرور',
    showPassword: 'إظهار كلمة المرور',
    hidePassword: 'إخفاء كلمة المرور',
    passwordHelp: 'استخدم 12 حرفًا على الأقل.',
    join: 'إنشاء حساب',
    signIn: 'تسجيل الدخول',
    signingIn: 'جارٍ الاتصال…',
    alreadyMember: 'هل تمت دعوتك وتسجيلك بالفعل؟',
    messagePlaceholder: 'اكتب رسالة…',
    attachImage: 'إرفاق صورة',
    removeImage: 'إزالة الصورة',
    imageTooLarge: 'اختر صورة JPEG أصغر من 2 ميغابايت.',
    sharedImage: 'صورة مشتركة',
    send: 'إرسال',
    sending: 'جارٍ الإرسال…',
    messages: 'الرسائل',
    members: 'الأشخاص',
    addFriend: 'إضافة صديق',
    requestSent: 'تم إرسال الطلب',
    cancelRequest: 'إلغاء الطلب',
    acceptRequest: 'قبول',
    declineRequest: 'رفض',
    removeFriend: 'إزالة صديق',
    friends: 'الأصدقاء',
    friendRequestSent: 'تم إرسال طلب الصداقة.',
    friendRequestAccepted: 'تم قبول طلب الصداقة.',
    friendRequestDeclined: 'تم رفض طلب الصداقة.',
    friendRequestCancelled: 'تم إلغاء طلب الصداقة.',
    friendRemoved: 'تمت إزالة الصديق.',
    online: 'متصل',
    offline: 'غير متصل',
    noMessages: 'لا توجد رسائل بعد. ابدأ المحادثة.',
    loading: 'جارٍ الاتصال بالدردشة…',
    connectionOnline: 'متصل',
    connectionOffline: 'انقطع الاتصال. جارٍ إعادة المحاولة…',
    back: 'العودة إلى الموقع',
    signOut: 'تسجيل الخروج',
    updatePhoto: 'تحديث الصورة',
    photoSaved: 'تم حفظ الصورة الشخصية.',
    photoError: 'تعذر حفظ الصورة. اختر صورة JPEG أصغر من 2 ميغابايت.',
    invalidInvite: 'الدعوة غير صالحة أو منتهية أو مستخدمة بالفعل.',
    passwordMismatch: 'اختر كلمة مرور من 12 حرفًا على الأقل.',
    requestError: 'تعذر إكمال الطلب. يرجى المحاولة مرة أخرى.',
    invalidResponse: 'أعاد الخادم استجابة غير متوقعة. تحقق من تشغيل الخادم ثم استخدم دعوة جديدة من لوحة الإدارة.',
    registrationResponseInvalid: 'لم يبدأ الخادم جلسة الدردشة. حاول تسجيل الدخول بحسابك الجديد أو اطلب دعوة جديدة.',
    sessionExpired: 'انتهت صلاحية جلسة الدردشة. يرجى تسجيل الدخول مجددًا.',
    emptyMessage: 'اكتب رسالة قبل الإرسال.',
    chatAlt: 'دردشة الفريق',
    whatsapp: 'واتساب',
    whatsappMessage: 'مرحبًا، أتواصل معك من دردشة الفريق.',
    reactions: 'التفاعلات',
    reactWith: 'تفاعل',
    imageAttachment: 'مرفق صورة',
    voiceCall: 'مكالمة صوتية',
    videoCall: 'مكالمة فيديو',
    calling: 'جارٍ الاتصال…',
    incomingCall: 'مكالمة صوتية واردة',
    incomingVideoCall: 'مكالمة فيديو واردة',
    connectingCall: 'جارٍ توصيل المكالمة…',
    connectingVideoCall: 'جارٍ توصيل مكالمة الفيديو…',
    activeCall: 'المكالمة الصوتية جارية',
    activeVideoCall: 'مكالمة الفيديو جارية',
    noAnswer: 'لا يوجد رد',
    yourVideo: 'الكاميرا الخاصة بك',
    remoteVideo: 'كاميرا العضو الآخر',
    answerCall: 'رد',
    declineCall: 'رفض',
    cancelCall: 'إلغاء المكالمة',
    endCall: 'إنهاء المكالمة',
    holdCall: 'تعليق المكالمة',
    resumeCall: 'استئناف المكالمة',
    callOnHold: 'المكالمة معلقة',
    youPutCallOnHold: 'لقد علّقت هذه المكالمة.',
    peerPutCallOnHold: 'قام العضو الآخر بتعليق هذه المكالمة.',
    muteMicrophone: 'كتم الميكروفون',
    unmuteMicrophone: 'تشغيل الميكروفون',
    turnCameraOff: 'إيقاف الكاميرا',
    turnCameraOn: 'تشغيل الكاميرا',
    chooseSpeaker: 'اختيار السماعة',
    useSpeaker: 'استخدام السماعة المحددة',
    useDefaultAudio: 'استخدام الصوت الافتراضي',
    speakerOutputUnsupported: 'لا يدعم هذا المتصفح اختيار السماعة؛ يتم استخدام مخرج الصوت الافتراضي.',
    speakerOutputFailed: 'تعذر تغيير مخرج الصوت. تحقق من أذونات المتصفح وحاول مرة أخرى.',
    callErrorTitle: 'تعذر الاتصال',
    callFailed: 'تعذر إجراء المكالمة. تأكد من اتصال جهازك بالإنترنت ثم حاول مرة أخرى.',
    ok: 'حسنًا',
  },
  fr: {
    title: 'Équipe PharmacyElaf',
    subtitle: 'Discussion de groupe privée',
    intro: 'Un espace privé pour les membres invités de l’équipe, la famille et les amis.',
    joinTitle: 'Rejoindre la discussion',
    loginTitle: 'Ravi de vous revoir',
    displayName: 'Votre nom',
    email: 'E-mail',
    username: 'Nom d’utilisateur',
    usernameOrEmail: 'Nom d’utilisateur ou e-mail',
    password: 'Mot de passe',
    showPassword: 'Afficher le mot de passe',
    hidePassword: 'Masquer le mot de passe',
    passwordHelp: 'Utilisez au moins 12 caractères.',
    join: 'Créer un compte',
    signIn: 'Se connecter',
    signingIn: 'Connexion…',
    alreadyMember: 'Déjà invité et inscrit ?',
    messagePlaceholder: 'Écrivez un message…',
    attachImage: 'Joindre une image',
    removeImage: 'Retirer l’image',
    imageTooLarge: 'Choisissez un JPEG de moins de 2 Mo.',
    sharedImage: 'Image partagée',
    send: 'Envoyer',
    sending: 'Envoi…',
    messages: 'Messages',
    members: 'Personnes',
    addFriend: 'Ajouter un ami',
    requestSent: 'Demande envoyée',
    cancelRequest: 'Annuler la demande',
    acceptRequest: 'Accepter',
    declineRequest: 'Refuser',
    removeFriend: 'Retirer cet ami',
    friends: 'Amis',
    friendRequestSent: 'Demande d’amitié envoyée.',
    friendRequestAccepted: 'Demande d’amitié acceptée.',
    friendRequestDeclined: 'Demande d’amitié refusée.',
    friendRequestCancelled: 'Demande d’amitié annulée.',
    friendRemoved: 'Ami retiré.',
    online: 'en ligne',
    offline: 'hors ligne',
    noMessages: 'Aucun message. Lancez la conversation.',
    loading: 'Connexion à la discussion…',
    connectionOnline: 'Connecté',
    connectionOffline: 'Connexion interrompue. Nouvelle tentative…',
    back: 'Retour au portfolio',
    signOut: 'Se déconnecter',
    updatePhoto: 'Changer la photo',
    photoSaved: 'Photo de profil enregistrée.',
    photoError: 'Impossible d’enregistrer la photo. Choisissez un JPEG de moins de 2 Mo.',
    invalidInvite: 'Cette invitation est invalide, expirée ou déjà utilisée.',
    passwordMismatch: 'Choisissez un mot de passe d’au moins 12 caractères.',
    requestError: 'La demande a échoué. Veuillez réessayer.',
    invalidResponse: 'Le serveur a renvoyé une réponse inattendue. Vérifiez qu’il fonctionne, puis utilisez une nouvelle invitation depuis le tableau de bord.',
    registrationResponseInvalid: 'Le serveur n’a pas démarré votre session. Essayez de vous connecter avec votre nouveau compte ou demandez une nouvelle invitation.',
    sessionExpired: 'Votre session a expiré. Veuillez vous reconnecter.',
    emptyMessage: 'Écrivez un message avant de l’envoyer.',
    chatAlt: 'Discussion de l’équipe',
    whatsapp: 'WhatsApp',
    whatsappMessage: 'Bonjour, je vous contacte depuis le chat de l’équipe.',
    reactions: 'Réactions',
    reactWith: 'Réagir',
    imageAttachment: 'Pièce jointe image',
    voiceCall: 'Appel vocal',
    videoCall: 'Appel vidéo',
    calling: 'Appel en cours…',
    incomingCall: 'Appel vocal entrant',
    incomingVideoCall: 'Appel vidéo entrant',
    connectingCall: 'Connexion de l’appel…',
    connectingVideoCall: 'Connexion de l’appel vidéo…',
    activeCall: 'Appel vocal en cours',
    activeVideoCall: 'Appel vidéo en cours',
    noAnswer: 'Pas de réponse',
    yourVideo: 'Votre caméra',
    remoteVideo: 'Caméra de l’autre membre',
    answerCall: 'Répondre',
    declineCall: 'Refuser',
    cancelCall: 'Annuler l’appel',
    endCall: 'Terminer l’appel',
    holdCall: 'Mettre en attente',
    resumeCall: 'Reprendre',
    callOnHold: 'Appel en attente',
    youPutCallOnHold: 'Vous avez mis cet appel en attente.',
    peerPutCallOnHold: 'L’autre membre a mis cet appel en attente.',
    muteMicrophone: 'Couper le micro',
    unmuteMicrophone: 'Activer le micro',
    turnCameraOff: 'Désactiver la caméra',
    turnCameraOn: 'Activer la caméra',
    chooseSpeaker: 'Choisir un haut-parleur',
    useSpeaker: 'Utiliser le haut-parleur choisi',
    useDefaultAudio: 'Utiliser la sortie audio par défaut',
    speakerOutputUnsupported: 'Ce navigateur ne permet pas de choisir une sortie audio ; la sortie par défaut est utilisée.',
    speakerOutputFailed: 'Impossible de changer la sortie audio. Vérifiez les autorisations du navigateur et réessayez.',
    callErrorTitle: 'Appel indisponible',
    callFailed: 'Impossible de passer l’appel. Vérifiez votre connexion Internet et réessayez.',
    ok: 'OK',
  },
}

async function readJson(response, text) {
  if (!response.headers.get('content-type')?.includes('application/json')) {
    throw new Error(text.invalidResponse)
  }
  try {
    return await response.json()
  } catch {
    throw new Error(text.invalidResponse)
  }
}

const toggleCallHold = async () => {
  const currentCall = activeCallRef.current
  if (!currentCall || currentCall.status !== 'connected' || isCallControlPending) return
  setIsCallControlPending(true)
  try {
    const result = await callRequest(`/api/chat/calls/${encodeURIComponent(currentCall.id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: isCallHeld ? 'resume' : 'hold' }),
    })
    const latestCall = activeCallRef.current
    if (latestCall?.id === currentCall.id) {
      updateCallState({ ...latestCall, heldBy: result.heldBy || null })
    }
    setCallControlError('')
  } catch (holdError) {
    console.error('Could not change call hold state:', holdError)
    setCallControlError(holdError.message || text.requestError)
  } finally {
    setIsCallControlPending(false)
  }
}

const toggleSpeakerOutput = async () => {
  const mediaDevices = navigator.mediaDevices
  const supportsOutputSelection = typeof mediaDevices?.selectAudioOutput === 'function'
    && typeof window.HTMLMediaElement?.prototype?.setSinkId === 'function'
  if (!supportsOutputSelection) {
    setCallControlError(text.speakerOutputUnsupported)
    return
  }

  try {
    if (!speakerDeviceId) {
      const selectedOutput = await mediaDevices.selectAudioOutput()
      if (!selectedOutput?.deviceId) throw new Error(text.speakerOutputFailed)
      const mediaElements = [remoteAudioRef.current, remoteVideoRef.current].filter(Boolean)
      await Promise.all(mediaElements.map((element) => element.setSinkId(selectedOutput.deviceId)))
      setSpeakerDeviceId(selectedOutput.deviceId)
      setIsSpeakerModeEnabled(true)
    } else {
      const nextDeviceId = isSpeakerModeEnabled ? 'default' : speakerDeviceId
      const mediaElements = [remoteAudioRef.current, remoteVideoRef.current].filter(Boolean)
      await Promise.all(mediaElements.map((element) => element.setSinkId(nextDeviceId)))
      setIsSpeakerModeEnabled(!isSpeakerModeEnabled)
    }
    setCallControlError('')
  } catch (speakerError) {
    console.error('Could not change call audio output:', speakerError)
    setCallControlError(text.speakerOutputFailed)
  }
}

async function preparePhoto(file) {
  if (!file.type.startsWith('image/') || file.size > 15 * 1024 * 1024) {
    throw new Error('invalid')
  }

  const sourceUrl = URL.createObjectURL(file)
  try {
    const image = new Image()
    await new Promise((resolve, reject) => {
      image.onload = resolve
      image.onerror = () => reject(new Error('invalid'))
      image.src = sourceUrl
    })
    const scale = Math.min(1, 600 / Math.max(image.width, image.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(image.width * scale)
    canvas.height = Math.round(image.height * scale)
    const context = canvas.getContext('2d')
    if (!context) throw new Error('invalid')
    context.drawImage(image, 0, 0, canvas.width, canvas.height)
    const photo = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.82))
    if (!photo || photo.size > 2 * 1024 * 1024) throw new Error('invalid')
    return photo
  } finally {
    URL.revokeObjectURL(sourceUrl)
  }
}

function photoToDataUrl(photo) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => typeof reader.result === 'string'
      ? resolve(reader.result)
      : reject(new Error('Could not read the selected image.'))
    reader.onerror = () => reject(new Error('Could not read the selected image.'))
    reader.readAsDataURL(photo)
  })
}

function waitForIceGathering(peerConnection) {
  if (peerConnection.iceGatheringState === 'complete') return Promise.resolve()

  return new Promise((resolve, reject) => {
    const timeout = window.setTimeout(() => {
      peerConnection.removeEventListener('icegatheringstatechange', onStateChange)
      reject(new Error('ICE gathering timed out.'))
    }, 15000)
    const onStateChange = () => {
      if (peerConnection.iceGatheringState !== 'complete') return
      window.clearTimeout(timeout)
      peerConnection.removeEventListener('icegatheringstatechange', onStateChange)
      resolve()
    }
    peerConnection.addEventListener('icegatheringstatechange', onStateChange)
    onStateChange()
  })
}

function ProtectedPhoto({ token, memberId, version = 0, label, className }) {
  const [source, setSource] = useState('')

  useEffect(() => {
    if (!memberId || !token) return undefined

    const controller = new AbortController()
    let objectUrl = ''
    let active = true
    fetch(apiUrl(`/api/chat/members/${encodeURIComponent(memberId)}/photo?v=${version}`), {
      headers: { Authorization: `Bearer ${token}` },
      signal: controller.signal,
    })
      .then((response) => response.ok ? response.blob() : null)
      .then((blob) => {
        if (!blob || !active) return
        objectUrl = URL.createObjectURL(blob)
        setSource(objectUrl)
      })
      .catch((error) => {
        if (active && error.name !== 'AbortError') setSource('')
      })

    return () => {
      active = false
      controller.abort()
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [memberId, token, version])

  return source && memberId && token
    ? <img className={className} src={source} alt={label} />
    : <span className={`${className} chat-avatar-fallback`} role="img" aria-label={label}>{label.slice(0, 1).toUpperCase()}</span>
}

function ProtectedChatImage({ token, imageUrl, label }) {
  const [source, setSource] = useState('')
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (!imageUrl || !token) return undefined
    const controller = new AbortController()
    let active = true
    let objectUrl = ''
    fetch(apiUrl(imageUrl), {
      headers: { Authorization: `Bearer ${token}` },
      signal: controller.signal,
    })
      .then((response) => {
        if (!response.ok) throw new Error('Image request failed.')
        return response.blob()
      })
      .then((blob) => {
        if (!active) return
        objectUrl = URL.createObjectURL(blob)
        setSource(objectUrl)
      })
      .catch((error) => {
        if (active && error.name !== 'AbortError') setFailed(true)
      })

    return () => {
      active = false
      controller.abort()
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [imageUrl, token])

  return source
    ? <img className="chat-message-image" src={source} alt={label} />
    : <span className="chat-image-loading" role="img" aria-label={label}>{failed ? label : '…'}</span>
}

function ChatPage({ language, onLanguageChange, whatsAppPhone }) {
  const text = chatText[language] || chatText.en
  const whatsAppUrl = whatsAppPhone
    ? `https://wa.me/${whatsAppPhone}?text=${encodeURIComponent(text.whatsappMessage)}`
    : ''
  const [theme, setTheme] = useState(() => window.localStorage.getItem('portfolio-theme') || 'dark')
  const [invite, setInvite] = useState(() => new URLSearchParams(window.location.search).get('invite') || '')
  const [token, setToken] = useState('')
  const [member, setMember] = useState(null)
  const [messages, setMessages] = useState([])
  const [members, setMembers] = useState([])
  const [attachment, setAttachment] = useState(null)
  const [attachmentPreview, setAttachmentPreview] = useState('')
  const [credentials, setCredentials] = useState({ username: '', email: '', password: '', displayName: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [draft, setDraft] = useState('')
  const [error, setError] = useState('')
  const [photoStatus, setPhotoStatus] = useState('')
  const [photoVersion, setPhotoVersion] = useState(0)
  const [isAuthenticating, setIsAuthenticating] = useState(false)
  const [isSending, setIsSending] = useState(false)
  const [isReactingToMessageId, setIsReactingToMessageId] = useState('')
  const [isPreparingAttachment, setIsPreparingAttachment] = useState(false)
  const [isSavingPhoto, setIsSavingPhoto] = useState(false)
  const [isUpdatingFriendId, setIsUpdatingFriendId] = useState('')
  const [friendStatus, setFriendStatus] = useState('')
  const [isConnected, setIsConnected] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [callState, setCallState] = useState(null)
  const [isStartingCall, setIsStartingCall] = useState(false)
  const [isAnsweringCall, setIsAnsweringCall] = useState(false)
  const [isCallErrorVisible, setIsCallErrorVisible] = useState(false)
  const [isCallControlPending, setIsCallControlPending] = useState(false)
  const [callControlError, setCallControlError] = useState('')
  const [isMicrophoneMuted, setIsMicrophoneMuted] = useState(false)
  const [isCameraMuted, setIsCameraMuted] = useState(false)
  const [speakerDeviceId, setSpeakerDeviceId] = useState('')
  const [isSpeakerModeEnabled, setIsSpeakerModeEnabled] = useState(false)
  const messagesEndRef = useRef(null)
  const activeCallRef = useRef(null)
  const peerConnectionRef = useRef(null)
  const localStreamRef = useRef(null)
  const remoteStreamRef = useRef(null)
  const remoteAudioRef = useRef(null)
  const localVideoRef = useRef(null)
  const remoteVideoRef = useRef(null)
  const failingCallRef = useRef('')
  const iceDisconnectTimerRef = useRef(null)

  const updateCallState = useCallback((nextCall) => {
    activeCallRef.current = nextCall
    setCallState(nextCall)
  }, [])

  const closePeerConnection = useCallback(() => {
    if (iceDisconnectTimerRef.current) {
      window.clearTimeout(iceDisconnectTimerRef.current)
      iceDisconnectTimerRef.current = null
    }
    const peerConnection = peerConnectionRef.current
    if (peerConnection) {
      peerConnection.ontrack = null
      peerConnection.onconnectionstatechange = null
      peerConnection.oniceconnectionstatechange = null
      peerConnection.close()
      peerConnectionRef.current = null
    }

    localStreamRef.current?.getTracks().forEach((track) => track.stop())
    localStreamRef.current = null
    remoteStreamRef.current = null
    if (remoteAudioRef.current) remoteAudioRef.current.srcObject = null
    if (localVideoRef.current) localVideoRef.current.srcObject = null
    if (remoteVideoRef.current) remoteVideoRef.current.srcObject = null
    setIsCallControlPending(false)
    setCallControlError('')
    setIsMicrophoneMuted(false)
    setIsCameraMuted(false)
    setSpeakerDeviceId('')
    setIsSpeakerModeEnabled(false)
  }, [])

  useEffect(() => {
    window.localStorage.setItem('portfolio-theme', theme)
  }, [theme])

  useEffect(() => {
    if (!attachmentPreview) return undefined
    return () => URL.revokeObjectURL(attachmentPreview)
  }, [attachmentPreview])

  const clearSession = useCallback((message) => {
    closePeerConnection()
    updateCallState(null)
    setToken('')
    setMember(null)
    setMessages([])
    setMembers([])
    setIsConnected(false)
    setIsLoading(false)
    setIsCallErrorVisible(false)
    setError(message || '')
  }, [closePeerConnection, updateCallState])

  const loadMessages = useCallback(async (sessionToken, showError = false) => {
    try {
      const response = await fetch(apiUrl('/api/chat/messages'), {
        headers: { Authorization: `Bearer ${sessionToken}` },
      })
      const result = await readJson(response, text)
      if (response.status === 401) {
        clearSession(text.sessionExpired)
        return false
      }
      if (!response.ok || !Array.isArray(result.messages) || !Array.isArray(result.members)) {
        throw new Error(result.message || text.requestError)
      }
      setMember(result.currentMember)
      setMembers(result.members)
      setMessages(result.messages)
      setIsConnected(true)
      setError('')
      return true
    } catch (loadError) {
      setIsConnected(false)
      if (showError) setError(loadError instanceof TypeError ? text.connectionOffline : loadError.message)
      return false
    } finally {
      if (showError) setIsLoading(false)
    }
  }, [clearSession, text])

  const callRequest = useCallback(async (endpoint, options = {}) => {
    const response = await fetch(apiUrl(endpoint), {
      ...options,
      headers: {
        ...options.headers,
        Authorization: `Bearer ${token}`,
      },
    })
    const result = await readJson(response, text)
    if (response.status === 401) {
      clearSession(text.sessionExpired)
      const sessionError = new Error(text.sessionExpired)
      sessionError.status = response.status
      throw sessionError
    }
    if (!response.ok) {
      const requestError = new Error(result.message || text.requestError)
      requestError.status = response.status
      throw requestError
    }
    return result
  }, [clearSession, text, token])

  const failVoiceCall = useCallback(async (callId) => {
    const activeId = callId || activeCallRef.current?.id || '__pending__'
    if (failingCallRef.current === activeId) return
    failingCallRef.current = activeId
    if (activeId !== '__pending__' && token) {
      try {
        await callRequest(`/api/chat/calls/${encodeURIComponent(activeId)}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'failed' }),
        })
      } catch (failureError) {
        if (failureError.status !== 409 && failureError.status !== 404) {
          console.error('Could not signal voice-call failure:', failureError)
        }
      }
    }
    closePeerConnection()
    updateCallState(null)
    setIsCallErrorVisible(true)
    failingCallRef.current = ''
  }, [callRequest, closePeerConnection, token, updateCallState])

  const createPeerConnection = useCallback(async (callId, callType) => {
    if (
      typeof window.RTCPeerConnection !== 'function' ||
      !navigator.mediaDevices?.getUserMedia
    ) {
      throw new Error('Voice calling is not available in this browser or connection.')
    }

    const serverConfig = await callRequest('/api/chat/ice-servers')
    if (!Array.isArray(serverConfig.iceServers) || serverConfig.iceServers.length === 0) {
      throw new Error('No WebRTC ICE servers are configured.')
    }
    const localStream = await navigator.mediaDevices.getUserMedia({
      audio: true,
      video: callType === 'video',
    })
    localStreamRef.current = localStream
    const peerConnection = new window.RTCPeerConnection({ iceServers: serverConfig.iceServers })
    peerConnectionRef.current = peerConnection
    localStream.getTracks().forEach((track) => peerConnection.addTrack(track, localStream))
    if (callType === 'video' && localVideoRef.current) {
      localVideoRef.current.srcObject = localStream
    }
    peerConnection.ontrack = (event) => {
      const [remoteStream] = event.streams
      const incomingStream = remoteStream || new MediaStream([event.track])
      remoteStreamRef.current = incomingStream
      const mediaElement = callType === 'video' ? remoteVideoRef.current : remoteAudioRef.current
      if (!mediaElement) return
      mediaElement.srcObject = incomingStream
      const playAttempt = mediaElement.play()
      if (playAttempt) {
        playAttempt.catch(() => { void failVoiceCall(callId) })
      }
    }
    peerConnection.onconnectionstatechange = () => {
      if (peerConnection.connectionState === 'connected') {
        const currentCall = activeCallRef.current
        if (currentCall && (!callId || currentCall.id === callId)) {
          updateCallState({ ...currentCall, status: 'connected' })
        }
      } else if (peerConnection.connectionState === 'failed') {
        void failVoiceCall(callId)
      }
    }
    peerConnection.oniceconnectionstatechange = () => {
      const state = peerConnection.iceConnectionState
      if (state === 'connected' || state === 'completed') {
        if (iceDisconnectTimerRef.current) {
          window.clearTimeout(iceDisconnectTimerRef.current)
          iceDisconnectTimerRef.current = null
        }
      } else if (state === 'disconnected' && !iceDisconnectTimerRef.current) {
        iceDisconnectTimerRef.current = window.setTimeout(() => {
          iceDisconnectTimerRef.current = null
          if (
            peerConnectionRef.current === peerConnection &&
            peerConnection.iceConnectionState === 'disconnected'
          ) {
            void failVoiceCall(callId)
          }
        }, 10000)
      } else if (state === 'failed') {
        void failVoiceCall(callId)
      }
    }
    return peerConnection
  }, [callRequest, failVoiceCall, iceDisconnectTimerRef, updateCallState])

  const startCall = async (person, callType) => {
    if (!token || !member || activeCallRef.current || isStartingCall || isAnsweringCall) return
    setIsStartingCall(true)
    setError('')
    try {
      const peerConnection = await createPeerConnection('', callType)
      const offer = await peerConnection.createOffer()
      await peerConnection.setLocalDescription(offer)
      await waitForIceGathering(peerConnection)
      if (!peerConnection.localDescription) throw new Error('The WebRTC offer could not be created.')
      const result = await callRequest('/api/chat/calls', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ recipientId: person.id, callType, offer: peerConnection.localDescription }),
      })
      if (typeof result.callId !== 'string') throw new Error(text.requestError)
      updateCallState({
        id: result.callId,
        role: 'caller',
        peerId: person.id,
        peerName: person.displayName,
        callType,
        heldBy: null,
        status: 'ringing',
      })
    } catch (callError) {
      console.error(`Could not place ${callType} call:`, callError)
      closePeerConnection()
      setIsCallErrorVisible(true)
    } finally {
      setIsStartingCall(false)
    }
  }

  const answerCall = async () => {
    const incomingCall = activeCallRef.current
    if (
      !incomingCall ||
      incomingCall.role !== 'callee' ||
      incomingCall.status !== 'ringing' ||
      isAnsweringCall
    ) return

    setIsAnsweringCall(true)
    try {
      const details = await callRequest(`/api/chat/calls/${encodeURIComponent(incomingCall.id)}`)
      if (['cancelled', 'rejected', 'ended', 'no-answer'].includes(details.call.status)) {
        updateCallState(null)
        return
      }
      if (details.call.status !== 'ringing') throw new Error('This call is no longer ringing.')
      const callType = details.call.callType || incomingCall.callType || 'voice'
      const peerConnection = await createPeerConnection(incomingCall.id, callType)
      await peerConnection.setRemoteDescription(details.call.offer)
      const answer = await peerConnection.createAnswer()
      await peerConnection.setLocalDescription(answer)
      await waitForIceGathering(peerConnection)
      if (!peerConnection.localDescription) throw new Error('The WebRTC answer could not be created.')
      await callRequest(`/api/chat/calls/${encodeURIComponent(incomingCall.id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'accept', answer: peerConnection.localDescription }),
      })
      updateCallState({ ...incomingCall, callType, status: 'connecting' })
    } catch (answerError) {
      console.error('Could not answer call:', answerError)
      await failVoiceCall(incomingCall.id)
    } finally {
      setIsAnsweringCall(false)
    }
  }

  const finishVoiceCall = async (action) => {
    const currentCall = activeCallRef.current
    if (!currentCall) return
    try {
      await callRequest(`/api/chat/calls/${encodeURIComponent(currentCall.id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      })
    } catch (finishError) {
      if (finishError.status !== 409 && finishError.status !== 404) {
        console.error('Could not finish voice call:', finishError)
        setIsCallErrorVisible(true)
      }
    } finally {
      closePeerConnection()
      updateCallState(null)
    }
  }

  useEffect(() => {
    if (!token) return undefined
    let loading = false
    let active = true
    const refresh = async (showError = false) => {
      if (loading || !active) return
      loading = true
      await loadMessages(token, showError)
      loading = false
    }
    const heartbeat = async () => {
      try {
        const response = await fetch(apiUrl('/api/chat/heartbeat'), {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        })
        if (response.status === 401) clearSession(text.sessionExpired)
      } catch {
        setIsConnected(false)
      }
    }
    void refresh(true)
    void heartbeat()
    const refreshTimer = window.setInterval(() => { void refresh() }, 4000)
    const heartbeatTimer = window.setInterval(() => { void heartbeat() }, 20000)

    return () => {
      active = false
      window.clearInterval(refreshTimer)
      window.clearInterval(heartbeatTimer)
    }
  }, [clearSession, loadMessages, text.sessionExpired, token])

  useEffect(() => {
    if (!token) return undefined
    let active = true
    let loading = false
    const refreshCalls = async () => {
      if (loading || !active) return
      loading = true
      try {
        const result = await callRequest('/api/chat/calls')
        if (!Array.isArray(result.calls) || !active || activeCallRef.current || !member?.id) return
        const incomingCall = result.calls.find((call) =>
          call.calleeId === member.id && call.status === 'ringing')
        if (incomingCall) {
          updateCallState({
            id: incomingCall.id,
            role: 'callee',
            peerId: incomingCall.callerId,
            peerName: incomingCall.callerName,
            callType: incomingCall.callType || 'voice',
            heldBy: incomingCall.heldBy || null,
            status: 'ringing',
          })
        }
      } catch (pollError) {
        if (active && pollError.status !== 401 && pollError instanceof TypeError) {
          setError(text.connectionOffline)
        }
      } finally {
        loading = false
      }
    }

    void refreshCalls()
    const timer = window.setInterval(() => { void refreshCalls() }, 1600)
    return () => {
      active = false
      window.clearInterval(timer)
    }
  }, [callRequest, member?.id, text.connectionOffline, token, updateCallState])

  useEffect(() => {
    if (callState?.callType !== 'video') return
    if (localVideoRef.current && localStreamRef.current) {
      localVideoRef.current.srcObject = localStreamRef.current
    }
    if (remoteVideoRef.current && remoteStreamRef.current) {
      remoteVideoRef.current.srcObject = remoteStreamRef.current
      const playAttempt = remoteVideoRef.current.play()
      if (playAttempt) playAttempt.catch(() => { void failVoiceCall(callState.id) })
    }
  }, [callState?.callType, callState?.id, failVoiceCall])

  useEffect(() => {
    if (!token || !callState?.id) return undefined
    const callId = callState.id
    let active = true
    let loading = false
    let answerApplied = false
    const refreshCall = async () => {
      if (loading || !active) return
      if (activeCallRef.current?.status === 'no-answer') return
      loading = true
      try {
        const result = await callRequest(`/api/chat/calls/${encodeURIComponent(callId)}`)
        const currentCall = activeCallRef.current
        if (!active || currentCall?.id !== callId) return
        if (
          result.call.status === 'accepted' &&
          (currentCall.heldBy || null) !== (result.call.heldBy || null)
        ) {
          updateCallState({ ...currentCall, heldBy: result.call.heldBy || null })
        }
        if (result.call.status === 'no-answer') {
          closePeerConnection()
          if (currentCall.role === 'caller') {
            updateCallState({ ...currentCall, status: 'no-answer' })
          } else {
            updateCallState(null)
          }
          return
        }
        if (result.call.status === 'failed') {
          closePeerConnection()
          updateCallState(null)
          setIsCallErrorVisible(true)
          return
        }
        if (['cancelled', 'rejected', 'ended'].includes(result.call.status)) {
          closePeerConnection()
          updateCallState(null)
          return
        }
        if (
          currentCall.role === 'caller' &&
          result.call.status === 'accepted' &&
          result.call.answer &&
          peerConnectionRef.current &&
          !answerApplied
        ) {
          answerApplied = true
          await peerConnectionRef.current.setRemoteDescription(result.call.answer)
          const latestCall = activeCallRef.current
          if (latestCall?.id === callId) updateCallState({ ...latestCall, status: 'connecting' })
        }
      } catch (pollError) {
        if (active && activeCallRef.current?.id === callId) {
          if (pollError.status !== 401) await failVoiceCall(callId)
        }
      } finally {
        loading = false
      }
    }

    void refreshCall()
    const timer = window.setInterval(() => { void refreshCall() }, 1200)
    return () => {
      active = false
      window.clearInterval(timer)
    }
  }, [callRequest, callState?.id, closePeerConnection, failVoiceCall, token, updateCallState])

  const isCallHeld = Boolean(callState?.heldBy)

  useEffect(() => {
    const isPaused = isCallHeld
    localStreamRef.current?.getAudioTracks().forEach((track) => {
      track.enabled = !isPaused && !isMicrophoneMuted
    })
    localStreamRef.current?.getVideoTracks().forEach((track) => {
      track.enabled = !isPaused && !isCameraMuted
    })
  }, [callState?.id, isCallHeld, isCameraMuted, isMicrophoneMuted])

  useEffect(() => {
    if (!token) return undefined
    const endCallOnPageHide = () => {
      const currentCall = activeCallRef.current
      if (currentCall && currentCall.status !== 'no-answer') {
        const action = currentCall.status === 'ringing'
          ? currentCall.role === 'caller' ? 'cancel' : 'reject'
          : 'end'
        void fetch(apiUrl(`/api/chat/calls/${encodeURIComponent(currentCall.id)}`), {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ action }),
          keepalive: true,
        }).then((response) => {
          if (!response.ok && response.status !== 409 && response.status !== 404) {
            console.error('Could not end voice call when leaving chat.')
          }
        }).catch((pageHideError) => {
          console.error('Could not end voice call when leaving chat:', pageHideError)
        })
        updateCallState(null)
      }
      closePeerConnection()
    }

    window.addEventListener('pagehide', endCallOnPageHide)
    return () => window.removeEventListener('pagehide', endCallOnPageHide)
  }, [closePeerConnection, token, updateCallState])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages])

  const authenticate = async (event) => {
    event.preventDefault()
    setIsAuthenticating(true)
    setError('')
    const endpoint = invite ? '/api/chat/register' : '/api/chat/login'
    const body = invite
      ? { ...credentials, invite }
      : { username: credentials.username, password: credentials.password }

    try {
      const response = await fetch(apiUrl(endpoint), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const result = await readJson(response, text)
      if (!response.ok) {
        throw new Error(response.status === 401 && invite ? text.invalidInvite : result.message || text.requestError)
      }
      if (typeof result.token !== 'string' || !result.member) {
        throw new Error(invite ? text.registrationResponseInvalid : text.invalidResponse)
      }
      setMember(result.member)
      setIsLoading(true)
      setToken(result.token)
      setCredentials({ username: '', email: '', password: '', displayName: '' })
      setShowPassword(false)
      if (invite) {
        setInvite('')
        window.history.replaceState({}, '', '/chat')
      }
    } catch (authError) {
      setError(authError instanceof TypeError ? text.connectionOffline : authError.message)
    } finally {
      setIsAuthenticating(false)
    }
  }

  const sendMessage = async (event) => {
    event.preventDefault()
    const message = draft.trim()
    if (!message && !attachment) {
      setError(text.emptyMessage)
      return
    }
    setIsSending(true)
    setError('')
    try {
      const response = await fetch(apiUrl('/api/chat/messages'), {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: message,
          image: attachment ? await photoToDataUrl(attachment) : null,
        }),
      })
      const result = await readJson(response, text)
      if (response.status === 401) {
        clearSession(text.sessionExpired)
        return
      }
      if (!response.ok || !result.message) throw new Error(result.message || text.requestError)
      setMessages((currentMessages) => [...currentMessages, result.message].slice(-100))
      setDraft('')
      setAttachment(null)
      setAttachmentPreview('')
    } catch (sendError) {
      setError(sendError instanceof TypeError ? text.connectionOffline : sendError.message || text.requestError)
    } finally {
      setIsSending(false)
    }
  }

  const reactToMessage = async (message, emoji) => {
    if (!token || isReactingToMessageId) return
    const currentReaction = message.reactions?.find((reaction) => reaction.memberId === member?.id)
    const nextEmoji = currentReaction?.emoji === emoji ? null : emoji
    setIsReactingToMessageId(message.id)
    setError('')
    try {
      const response = await fetch(apiUrl(`/api/chat/messages/${encodeURIComponent(message.id)}/reaction`), {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ emoji: nextEmoji }),
      })
      const result = await readJson(response, text)
      if (response.status === 401) {
        clearSession(text.sessionExpired)
        return
      }
      if (!response.ok || !Array.isArray(result.reactions)) {
        throw new Error(result.message || text.requestError)
      }
      setMessages((currentMessages) => currentMessages.map((currentMessage) => (
        currentMessage.id === message.id
          ? { ...currentMessage, reactions: result.reactions }
          : currentMessage
      )))
    } catch (reactionError) {
      setError(reactionError instanceof TypeError ? text.connectionOffline : reactionError.message || text.requestError)
    } finally {
      setIsReactingToMessageId('')
    }
  }

  const updateFriendship = async (person, action) => {
    if (!token || isUpdatingFriendId) return
    setIsUpdatingFriendId(person.id)
    setFriendStatus('')
    setError('')
    try {
      if (action === 'request') {
        await callRequest('/api/chat/friends', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ memberId: person.id }),
        })
      } else {
        if (!person.friendship?.id) throw new Error(text.requestError)
        await callRequest(`/api/chat/friends/${encodeURIComponent(person.friendship.id)}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action }),
        })
      }

      const refreshed = await loadMessages(token, true)
      if (!refreshed) return
      const successMessage = {
        request: text.friendRequestSent,
        accept: text.friendRequestAccepted,
        decline: text.friendRequestDeclined,
        cancel: text.friendRequestCancelled,
        remove: text.friendRemoved,
      }[action]
      setFriendStatus(successMessage)
    } catch (friendError) {
      setError(friendError instanceof TypeError ? text.connectionOffline : friendError.message || text.requestError)
    } finally {
      setIsUpdatingFriendId('')
    }
  }

  const chooseAttachment = async (event) => {
    const [file] = event.currentTarget.files
    event.currentTarget.value = ''
    if (!file) return
    setIsPreparingAttachment(true)
    setError('')
    try {
      const photo = await preparePhoto(file)
      setAttachment(photo)
      setAttachmentPreview(URL.createObjectURL(photo))
    } catch {
      setError(text.imageTooLarge)
    } finally {
      setIsPreparingAttachment(false)
    }
  }

  const removeAttachment = () => {
    setAttachment(null)
    setAttachmentPreview('')
  }

  const uploadPhoto = async (event) => {
    const [file] = event.currentTarget.files
    event.currentTarget.value = ''
    if (!file) return
    setIsSavingPhoto(true)
    setPhotoStatus('')
    setError('')
    try {
      const photo = await preparePhoto(file)
      const response = await fetch(apiUrl('/api/chat/profile-photo'), {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'image/jpeg' },
        body: photo,
      })
      const result = await readJson(response, text)
      if (!response.ok || result.saved !== true) throw new Error(result.message || text.photoError)
      setMember((currentMember) => ({ ...currentMember, hasPhoto: true }))
      setPhotoVersion(Date.now())
      setPhotoStatus(text.photoSaved)
    } catch {
      setError(text.photoError)
    } finally {
      setIsSavingPhoto(false)
    }
  }

  const signOut = async () => {
    const currentCall = activeCallRef.current
    if (currentCall && currentCall.status !== 'no-answer') {
      const action = currentCall.status === 'ringing'
        ? currentCall.role === 'caller' ? 'cancel' : 'reject'
        : 'end'
      await finishVoiceCall(action)
    }
    try {
      const response = await fetch(apiUrl('/api/chat/logout'), {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      })
      if (!response.ok) setError(text.connectionOffline)
    } catch {
      setError(text.connectionOffline)
    } finally {
      clearSession()
    }
  }

  const onlineCount = members.filter((person) => person.online).length
  const isIncomingCall = callState?.role === 'callee' && callState.status === 'ringing'
  const isNoAnswerCall = callState?.status === 'no-answer'
  const isVideoCall = callState?.callType === 'video'
  const callDialogTitle = isNoAnswerCall
    ? text.noAnswer
    : isCallHeld
      ? text.callOnHold
    : isIncomingCall
      ? isVideoCall ? text.incomingVideoCall : text.incomingCall
      : callState?.status === 'ringing'
        ? text.calling
        : callState?.status === 'connected'
          ? isVideoCall ? text.activeVideoCall : text.activeCall
          : isVideoCall ? text.connectingVideoCall : text.connectingCall

  return (
    <div className={`app-shell chat-shell ${theme}`} lang={language} dir={language === 'ar' ? 'rtl' : 'ltr'}>
      <div className="stars" aria-hidden="true" />
      <header className="site-header">
        <div className="container chat-header">
          <a className="wordmark" href="/" aria-label={text.back}>Abdu <span>Salim</span> MR Push</a>
          <div className="chat-header-actions">
            <label className="language-control">
              <span>{language === 'ar' ? 'اللغة' : language === 'fr' ? 'Langue' : 'Language'}</span>
              <select value={language} onChange={(event) => onLanguageChange(event.target.value)} aria-label={language === 'ar' ? 'اللغة' : language === 'fr' ? 'Langue' : 'Language'}>
                <option value="en">English</option>
                <option value="ar">العربية</option>
                <option value="fr">Français</option>
              </select>
            </label>
            <button
              className="icon-button theme-button"
              type="button"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            >
              {theme === 'dark' ? '🌙' : '☀️'}
            </button>
            {whatsAppUrl && (
              <a className="button button-secondary chat-whatsapp-link" href={whatsAppUrl} target="_blank" rel="noopener noreferrer">
                {text.whatsapp}
              </a>
            )}
            <a className="admin-back-link" href="/">{text.back}</a>
          </div>
        </div>
      </header>

      <main className="container chat-main">
        {!token ? (
          <section className="panel chat-auth-panel">
            <span className="chat-auth-icon" aria-hidden="true">💬</span>
            <p className="eyebrow">{text.subtitle}</p>
            <h1>{invite ? text.joinTitle : text.loginTitle}</h1>
            <p className="admin-intro">{text.intro}</p>
            <form className="contact-form" onSubmit={authenticate}>
              {invite && (
                <label>
                  {text.displayName}
                  <input
                    autoComplete="name"
                    maxLength={80}
                    required
                    value={credentials.displayName}
                    onChange={(event) => setCredentials({ ...credentials, displayName: event.target.value })}
                  />
                </label>
              )}
              {invite && (
                <label>
                  {text.email}
                  <input
                    autoComplete="email"
                    maxLength={254}
                    required
                    type="email"
                    value={credentials.email}
                    onChange={(event) => setCredentials({ ...credentials, email: event.target.value })}
                  />
                </label>
              )}
              <label>
                {invite ? text.username : text.usernameOrEmail}
                <input
                  autoComplete="username"
                  maxLength={invite ? 30 : 254}
                  minLength={invite ? 3 : undefined}
                  required
                  value={credentials.username}
                  onChange={(event) => setCredentials({ ...credentials, username: event.target.value })}
                />
              </label>
              <label>
                {text.password}
                <span className="password-field">
                  <input
                    autoComplete={invite ? 'new-password' : 'current-password'}
                    maxLength={128}
                    minLength={invite ? 12 : undefined}
                    required
                    type={showPassword ? 'text' : 'password'}
                    value={credentials.password}
                    onChange={(event) => setCredentials({ ...credentials, password: event.target.value })}
                  />
                  <button
                    className="password-toggle"
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    aria-label={showPassword ? text.hidePassword : text.showPassword}
                    aria-pressed={showPassword}
                    title={showPassword ? text.hidePassword : text.showPassword}
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" />
                      <circle cx="12" cy="12" r="3" />
                      {showPassword && <path d="m3 3 18 18" />}
                    </svg>
                  </button>
                </span>
                {invite && <small className="chat-help-text">{text.passwordHelp}</small>}
              </label>
              {error && <p className="contact-status error" role="alert">{error}</p>}
              <button className="button button-primary" type="submit" disabled={isAuthenticating}>
                {isAuthenticating ? text.signingIn : invite ? text.join : text.signIn}
              </button>
            </form>
            {invite && <p className="chat-auth-switch"><a href="/chat">{text.alreadyMember}</a></p>}
          </section>
        ) : (
          <section className="chat-layout" aria-label={text.chatAlt}>
            <aside className="panel chat-sidebar">
              <div className="chat-group-heading">
                <div className="chat-group-icon" aria-hidden="true">🤝</div>
                <div>
                  <p className="eyebrow">{text.subtitle}</p>
                  <h1>{text.title}</h1>
                </div>
              </div>
              <p className="chat-group-description">{text.intro}</p>
              <div className="chat-members-heading">
                <h2>{text.members}</h2>
                <span>{onlineCount} {text.online}</span>
              </div>
              <ul className="chat-member-list">
                {members.map((person) => (
                  <li key={person.id}>
                    <ProtectedPhoto
                      token={token}
                      memberId={person.hasPhoto ? person.id : ''}
                      version={person.id === member.id ? photoVersion : 0}
                      label={person.displayName}
                      className="chat-avatar"
                    />
                    <span className={`chat-presence-dot ${person.online ? 'online' : ''}`} aria-hidden="true" />
                    <span className="chat-member-name">{person.displayName}</span>
                    <span className="chat-member-status">{person.online ? text.online : text.offline}</span>
                    {person.id !== member.id && (
                      <>
                        <div className="chat-friend-actions">
                          {!person.friendship && (
                            <button
                              className="chat-friend-button"
                              type="button"
                              onClick={() => { void updateFriendship(person, 'request') }}
                              disabled={Boolean(isUpdatingFriendId)}
                            >
                              {isUpdatingFriendId === person.id ? '…' : text.addFriend}
                            </button>
                          )}
                          {person.friendship?.status === 'outgoing' && (
                            <button
                              className="chat-friend-button"
                              type="button"
                              onClick={() => { void updateFriendship(person, 'cancel') }}
                              disabled={Boolean(isUpdatingFriendId)}
                            >
                              {isUpdatingFriendId === person.id ? '…' : text.cancelRequest}
                            </button>
                          )}
                          {person.friendship?.status === 'incoming' && (
                            <>
                              <button
                                className="chat-friend-button"
                                type="button"
                                onClick={() => { void updateFriendship(person, 'accept') }}
                                disabled={Boolean(isUpdatingFriendId)}
                              >
                                {isUpdatingFriendId === person.id ? '…' : text.acceptRequest}
                              </button>
                              <button
                                className="chat-friend-button secondary"
                                type="button"
                                onClick={() => { void updateFriendship(person, 'decline') }}
                                disabled={Boolean(isUpdatingFriendId)}
                              >
                                {text.declineRequest}
                              </button>
                            </>
                          )}
                          {person.friendship?.status === 'friend' && (
                            <button
                              className="chat-friend-button secondary"
                              type="button"
                              onClick={() => { void updateFriendship(person, 'remove') }}
                              disabled={Boolean(isUpdatingFriendId)}
                            >
                              {isUpdatingFriendId === person.id ? '…' : text.removeFriend}
                            </button>
                          )}
                        </div>
                        <button
                          className="chat-call-button"
                          type="button"
                          aria-label={`${text.voiceCall} ${person.displayName}`}
                          title={`${text.voiceCall} ${person.displayName}`}
                          onClick={() => { void startCall(person, 'voice') }}
                          disabled={Boolean(callState) || isStartingCall || isAnsweringCall}
                        >
                          <svg viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.2 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.8a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.84.58 2.8.7A2 2 0 0 1 22 16.92z" />
                          </svg>
                        </button>
                        <button
                          className="chat-call-button"
                          type="button"
                          aria-label={`${text.videoCall} ${person.displayName}`}
                          title={`${text.videoCall} ${person.displayName}`}
                          onClick={() => { void startCall(person, 'video') }}
                          disabled={Boolean(callState) || isStartingCall || isAnsweringCall}
                        >
                          <svg viewBox="0 0 24 24" aria-hidden="true">
                            <rect x="3" y="6" width="13" height="12" rx="2" />
                            <path d="m16 10 5-3v10l-5-3" />
                          </svg>
                        </button>
                      </>
                    )}
                  </li>
                ))}
              </ul>
              {friendStatus && <p className="contact-status success chat-friend-status" role="status">{friendStatus}</p>}
              <div className="chat-profile-panel">
                <ProtectedPhoto
                  token={token}
                  memberId={member?.hasPhoto ? member.id : ''}
                  version={photoVersion}
                  label={member?.displayName || ''}
                  className="chat-avatar chat-profile-avatar"
                />
                <div className="chat-profile-name">
                  <strong>{member?.displayName}</strong>
                  <span>@{member?.username}</span>
                </div>
                <label className="button button-quiet chat-photo-button">
                  {isSavingPhoto ? '…' : text.updatePhoto}
                  <input type="file" accept="image/*" onChange={uploadPhoto} disabled={isSavingPhoto} />
                </label>
                <button className="button button-quiet chat-signout-button" type="button" onClick={signOut}>
                  {text.signOut}
                </button>
              </div>
              {photoStatus && <p className="contact-status success" role="status">{photoStatus}</p>}
            </aside>

            <section className="panel chat-conversation">
              <div className="chat-conversation-header">
                <div>
                  <h2>{text.title}</h2>
                  <span className={isConnected ? 'chat-connection connected' : 'chat-connection'}>
                    <span aria-hidden="true" />
                    {isConnected ? text.connectionOnline : text.connectionOffline}
                  </span>
                </div>
                <span className="chat-message-count">{messages.length} {text.messages.toLowerCase()}</span>
              </div>
              <div className="chat-message-list" aria-live="polite">
                {isLoading ? (
                  <p className="chat-empty">{text.loading}</p>
                ) : messages.length === 0 ? (
                  <p className="chat-empty">{text.noMessages}</p>
                ) : messages.map((message) => {
                  const author = members.find((person) => person.id === message.memberId)
                  const isOwnMessage = message.memberId === member.id
                  const reactions = Array.isArray(message.reactions) ? message.reactions : []
                  const ownReaction = reactions.find((reaction) => reaction.memberId === member.id)
                  const reactionGroups = chatReactionEmojis
                    .map((emoji) => ({
                      emoji,
                      members: reactions.filter((reaction) => reaction.emoji === emoji),
                    }))
                    .filter((group) => group.members.length > 0)
                  return (
                    <article className={`chat-message ${isOwnMessage ? 'own' : ''}`} key={message.id}>
                      {!isOwnMessage && (
                        <ProtectedPhoto
                          token={token}
                          memberId={author?.hasPhoto ? author.id : ''}
                          label={message.authorName}
                          className="chat-avatar chat-message-avatar"
                        />
                      )}
                      <div className="chat-message-content">
                        {!isOwnMessage && <strong>{message.authorName}</strong>}
                        {message.imageUrl && (
                          <ProtectedChatImage token={token} imageUrl={message.imageUrl} label={text.sharedImage} />
                        )}
                        {message.text && <p>{message.text}</p>}
                        <time dateTime={message.createdAt}>
                          {new Date(message.createdAt).toLocaleTimeString(language, { hour: 'numeric', minute: '2-digit' })}
                        </time>
                        <div className="chat-message-reactions" role="group" aria-label={text.reactions}>
                          {reactionGroups.map((group) => (
                            <button
                              className={`chat-reaction-chip ${ownReaction?.emoji === group.emoji ? 'selected' : ''}`}
                              type="button"
                              key={group.emoji}
                              onClick={() => { void reactToMessage(message, group.emoji) }}
                              disabled={Boolean(isReactingToMessageId)}
                              aria-label={`${group.emoji} ${group.members.length}`}
                              aria-pressed={ownReaction?.emoji === group.emoji}
                              title={group.members.map((reaction) => reaction.memberName).join(', ')}
                            >
                              <span>{group.emoji}</span>
                              <span>{group.members.length}</span>
                            </button>
                          ))}
                          <details className="chat-reaction-picker">
                            <summary aria-label={text.reactWith} title={text.reactWith}>＋</summary>
                            <div className="chat-reaction-picker-options" role="group" aria-label={text.reactWith}>
                              {chatReactionEmojis.map((emoji) => (
                                <button
                                  type="button"
                                  key={emoji}
                                  onClick={() => { void reactToMessage(message, emoji) }}
                                  disabled={Boolean(isReactingToMessageId)}
                                  aria-label={`${text.reactWith} ${emoji}`}
                                  aria-pressed={ownReaction?.emoji === emoji}
                                >
                                  {emoji}
                                </button>
                              ))}
                            </div>
                          </details>
                        </div>
                      </div>
                    </article>
                  )
                })}
                <div ref={messagesEndRef} />
              </div>
              {error && <p className="contact-status error chat-status" role="alert">{error}</p>}
              {attachmentPreview && (
                <div className="chat-attachment-preview">
                  <img src={attachmentPreview} alt={text.sharedImage} />
                  <button
                    className="button button-quiet"
                    type="button"
                    onClick={removeAttachment}
                    aria-label={text.removeImage}
                    title={text.removeImage}
                  >
                    ×
                  </button>
                </div>
              )}
              <form className="chat-compose" onSubmit={sendMessage}>
                <label className="sr-only" htmlFor="chat-message">{text.messagePlaceholder}</label>
                <textarea
                  id="chat-message"
                  maxLength={2000}
                  placeholder={text.messagePlaceholder}
                  rows={1}
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' && !event.shiftKey) {
                      event.preventDefault()
                      event.currentTarget.form.requestSubmit()
                    }
                  }}
                />
                <label className="button button-quiet chat-attach-button" title={text.attachImage}>
                  <span aria-hidden="true">🖼️</span>
                  <span className="sr-only">{text.attachImage}</span>
                  <input
                    type="file"
                    accept="image/*"
                    aria-label={text.attachImage}
                    onChange={chooseAttachment}
                    disabled={isPreparingAttachment || isSending}
                  />
                </label>
                <button className="button button-primary" type="submit" disabled={isSending || isPreparingAttachment || (!draft.trim() && !attachment)}>
                  {isSending ? text.sending : text.send}
                </button>
              </form>
            </section>
          </section>
        )}
      </main>
      {token && <audio ref={remoteAudioRef} className="chat-remote-audio" autoPlay playsInline aria-hidden="true" />}
      {callState && (
        <div className="chat-call-backdrop">
          <section
            className="panel chat-call-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="chat-call-title"
          >
            <span className="chat-call-icon" aria-hidden="true">{isVideoCall ? '📹' : '📞'}</span>
            <h2 id="chat-call-title">{callDialogTitle}</h2>
            <p>{callState.peerName}</p>
            <small className="chat-call-type">{isVideoCall ? text.videoCall : text.voiceCall}</small>
            {callControlError && (
              <p className="contact-status error chat-status" role="alert">{callControlError}</p>
            )}
            {isCallHeld && (
              <small className="chat-call-hold-status" role="status">
                {callState.heldBy === member?.id ? text.youPutCallOnHold : text.peerPutCallOnHold}
              </small>
            )}
            {isVideoCall && !isNoAnswerCall && (
              <div className="chat-video-stage">
                <video
                  ref={remoteVideoRef}
                  className="chat-video-remote"
                  autoPlay
                  playsInline
                  aria-label={text.remoteVideo}
                />
                <video
                  ref={localVideoRef}
                  className="chat-video-local"
                  autoPlay
                  muted
                  playsInline
                  aria-label={text.yourVideo}
                />
              </div>
            )}
            <div className="chat-call-actions">
              {isNoAnswerCall ? (
                <button
                  className="button button-primary"
                  type="button"
                  onClick={() => {
                    closePeerConnection()
                    updateCallState(null)
                  }}
                >
                  {text.ok}
                </button>
              ) : isIncomingCall ? (
                <>
                  <button
                    className="button button-primary"
                    type="button"
                    onClick={() => { void answerCall() }}
                    disabled={isAnsweringCall}
                  >
                    {isAnsweringCall
                      ? isVideoCall ? text.connectingVideoCall : text.connectingCall
                      : text.answerCall}
                  </button>
                  <button
                    className="button button-quiet"
                    type="button"
                    onClick={() => { void finishVoiceCall('reject') }}
                    disabled={isAnsweringCall}
                  >
                    {text.declineCall}
                  </button>
                </>
              ) : (
                <>
                  {callState.status === 'connected' && (
                    <div className="chat-call-control-row">
                      <button
                        className="button button-quiet"
                        type="button"
                        onClick={() => { void toggleCallHold() }}
                        disabled={isCallControlPending}
                        aria-pressed={isCallHeld}
                      >
                        {isCallHeld ? text.resumeCall : text.holdCall}
                      </button>
                      <button
                        className="button button-quiet"
                        type="button"
                        onClick={() => { setIsMicrophoneMuted((muted) => !muted) }}
                        aria-pressed={isMicrophoneMuted}
                      >
                        {isMicrophoneMuted ? text.unmuteMicrophone : text.muteMicrophone}
                      </button>
                      {isVideoCall && (
                        <button
                          className="button button-quiet"
                          type="button"
                          onClick={() => { setIsCameraMuted((muted) => !muted) }}
                          aria-pressed={isCameraMuted}
                        >
                          {isCameraMuted ? text.turnCameraOn : text.turnCameraOff}
                        </button>
                      )}
                      <button
                        className="button button-quiet"
                        type="button"
                        onClick={() => { void toggleSpeakerOutput() }}
                        aria-pressed={isSpeakerModeEnabled}
                      >
                        {isSpeakerModeEnabled ? text.useDefaultAudio : speakerDeviceId ? text.useSpeaker : text.chooseSpeaker}
                      </button>
                    </div>
                  )}
                  <button
                    className={`button ${callState.status === 'ringing' ? 'button-quiet' : 'button-danger'}`}
                    type="button"
                    onClick={() => {
                      void finishVoiceCall(callState.status === 'ringing' ? 'cancel' : 'end')
                    }}
                  >
                    {callState.status === 'ringing' ? text.cancelCall : text.endCall}
                  </button>
                </>
              )}
            </div>
          </section>
        </div>
      )}
      {isCallErrorVisible && (
        <div className="chat-call-backdrop">
          <section
            className="panel chat-call-dialog chat-call-error"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="chat-call-error-title"
          >
            <h2 id="chat-call-error-title">{text.callErrorTitle}</h2>
            <p>{text.callFailed}</p>
            <button className="button button-primary" type="button" onClick={() => setIsCallErrorVisible(false)}>
              {text.ok}
            </button>
          </section>
        </div>
      )}
    </div>
  )
}

export default ChatPage
