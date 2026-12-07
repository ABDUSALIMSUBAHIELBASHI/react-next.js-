# Abdu Salim MR Push — Portfolio

A responsive React portfolio built with Vite.

## Run locally

Install the project dependencies and create a private local environment file:

```powershell
npm install
Copy-Item .env.example .env.local
```

Open `.env.local`. The MongoDB database name is `MR_PUSH1282025`; MongoDB
namespace names cannot contain spaces, so the supplied name uses an underscore.
Make sure MongoDB is installed and running locally. Email notifications require
`SMTP_USER`, `SMTP_PASS`, and `CONTACT_TO_EMAIL`. For Gmail, use a Google App
Password (Google requires 2-Step Verification). Keep `.env.local` private; it
is ignored by Git. The backend still saves contact messages to MongoDB if email
is missing or unavailable, and reports that email could not be delivered.

For the private message dashboard, set `ADMIN_USERNAME` and `ADMIN_PASSWORD` in
`.env.local` to credentials of your choice. Use a unique, strong password and
keep both values private. The dashboard is at `http://localhost:5173/admin`;
sign-in is disabled until both variables are configured. Sessions expire after
one hour; session records are stored in MongoDB so they work across backend
restarts and instances. The admin can delete individual messages after
confirmation. Language and theme preferences are available in the dashboard,
and profile photos are stored in MongoDB.
After signing in, use the profile photo controls to choose an image or capture
one with your camera. The photo is resized and stored in MongoDB, then displayed
in the portfolio hero and About section. Camera access requires browser
permission and HTTPS (or localhost); the upload is limited to 2 MB after
compression.

The private group chat is at `http://localhost:5173/chat`. From the admin
dashboard, create a separate invitation for each team member, family member, or
friend, then share each link privately. Invitations can be used once and expire
after 24 hours; anyone holding a valid link can register, so do not post links
publicly. Invited members provide an email when registering; it is kept private
and members can sign in with either their username or email plus password.
Chat accounts require a password of at least 12 characters. Chat messages,
JPEG image attachments, and member profile photos are stored in MongoDB, and
only signed-in members can read them. Images are resized in the browser and
limited to 2 MB. The chat has
one shared group room, shows online status, and refreshes messages every four
seconds; it does not send push or email notifications. Sessions expire after
12 hours. Members can send friend requests to other invited chat members,
accept or decline incoming requests, cancel outgoing requests, and remove
accepted friends. The people list shows online status and each member's
friend-request state. Friend requests do not create private conversations;
messages remain in the shared group room. Members can add, change, or remove
one emoji reaction per message;
reactions are visible to signed-in team members and included with the latest
100 messages in the admin dashboard. Admins can view chat image attachments
there after signing in. The portfolio and chat use a WhatsApp click-to-chat
link for the published contact number; this opens WhatsApp externally and does
not synchronize WhatsApp messages or control WhatsApp calls. The website's
own voice/video calls have separate answer/decline controls. Members can place
one-to-one voice and video calls with online
members. Calls ring for 45 seconds; if unanswered, the caller sees “No answer”
and no missed-call notice is saved for the recipient. Voice calls require
microphone permission; video calls require microphone and camera permission.
Connected calls provide hold/resume, microphone mute, audio-output selection,
and end-call controls. During video calls, either participant can also turn
their own camera on or off. Holding pauses audio and video tracks for both
participants. Speaker selection uses browser support when available; otherwise
audio remains on the device's default output. Calls require HTTPS (or localhost)
and use WebRTC with STUN by default. For
reliable calling through restrictive networks, configure
a TURN relay that supports time-limited credentials: set `TURN_URL` (one or
more comma-separated `turn:` URLs) and its private `TURN_SHARED_SECRET` in
`.env.local`. The backend issues short-lived credentials to signed-in chat
members; never share the TURN secret. Calls are signaled through the backend
and automatically expire if unanswered.

Start the frontend and backend together from the project root:

```powershell
npm run dev
```

To run them separately, use two terminals from the project root. Start the
backend in one terminal:

```powershell
npm run server
```

Alternatively, from the `backend` folder, run `npm run dev` or `npm run server`.

Start Vite in the other:

```powershell
npm run dev:client
```

Only start one copy of Vite. If port 3001 already has a healthy backend, the
backend child may report that the port is occupied; Vite stays running and can
use the existing backend. Check `http://localhost:3001/api/health`. If port
5173 is already in use, stop the other Vite process with `Ctrl+C` before
starting another one.

Open the Vite URL printed in the terminal (usually `http://localhost:5173`).
Check that the backend is responding at `http://localhost:3001/api/health`.
Check database readiness at `http://localhost:3001/api/ready`.
Contact submissions are stored in MongoDB, then emailed through Gmail when
SMTP is configured. The form only reports email delivery after Gmail accepts
the message; if email delivery fails, it confirms the message was saved and
shows a warning instead of losing the form submission.
The API limits submissions to five per 15 minutes in production and 100 per
15 minutes in development. Press `Ctrl+C` to stop the services started by this
command.

The built-in rate limiter uses in-memory counters, so limits are per backend
process. For a horizontally scaled production deployment, configure a shared
rate-limit store and ensure the frontend host proxies `/api` to the backend.

## Deploy online

The app has a React frontend and a separate Node/MongoDB API. The included
`netlify.toml` builds and publishes the frontend to Netlify, and `render.yaml`
configures the API service for Render. MongoDB must be reachable online, such
as through MongoDB Atlas. These providers deploy from a Git repository; push
the project source to a private GitHub repository without `.env.local` or any
secrets before connecting the providers.

1. Create a MongoDB Atlas cluster and database user. Allow connections from
   Render's outbound IP addresses in Atlas Network Access, then copy the Atlas
   connection string for `MONGODB_URI`.
2. Import the GitHub repository into Netlify. It reads `netlify.toml` for the
   build command and `dist` publish directory. After creating the site, note
   its public origin, such as `https://your-site.netlify.app`.
3. Create a Render Blueprint from the same repository. It reads `render.yaml`.
   Set `MONGODB_URI`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, and `CORS_ORIGINS`
   as Render environment variables. Set `CORS_ORIGINS` to the exact Netlify
   origin (comma-separate additional trusted origins, with no trailing slash).
   Use a unique strong admin password.
4. After the Render API is deployed, set `VITE_API_URL` in the Netlify site
   environment to the API's HTTPS origin, for example
   `https://my-portfolio-api.onrender.com`, then trigger a new Netlify deploy.
   The frontend uses this origin for all API requests; local development keeps
   using Vite's `/api` proxy when `VITE_API_URL` is blank.
5. Verify the Render service at `/api/health` and `/api/ready`, then open the
   Netlify site and test the portfolio, `/admin`, and `/chat`.

Email notifications are optional. To enable them, configure `SMTP_USER`,
`SMTP_PASS`, and `CONTACT_TO_EMAIL` in Render's environment settings. For
Gmail, use a Google App Password; never commit credentials or paste them into
chat. WebRTC voice/video calls use STUN by default; reliable calling through
restrictive networks also requires configuring `TURN_URL` and
`TURN_SHARED_SECRET` on Render.

## Production build

```powershell
npm run build
npm run server
```

The production frontend host must proxy `/api` requests to the running backend,
and the backend must use a reachable MongoDB URI (not `localhost` unless both
services run on the same machine).

# home
