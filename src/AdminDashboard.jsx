import { useCallback, useEffect, useRef, useState } from 'react'
import { apiUrl } from './apiUrl'

const maxPhotoInputBytes = 15 * 1024 * 1024
const maxStoredPhotoBytes = 2 * 1024 * 1024

async function prepareProfilePhoto(file) {
  if (!file.type.startsWith('image/')) throw new Error('invalid')
  if (file.size > maxPhotoInputBytes) throw new Error('too-large')

  const sourceUrl = URL.createObjectURL(file)
  try {
    const image = new Image()
    await new Promise((resolve, reject) => {
      image.onload = resolve
      image.onerror = () => reject(new Error('unreadable'))
      image.src = sourceUrl
    })

    const scale = Math.min(1, 1000 / Math.max(image.width, image.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(image.width * scale)
    canvas.height = Math.round(image.height * scale)
    const context = canvas.getContext('2d')
    if (!context) throw new Error('unreadable')
    context.drawImage(image, 0, 0, canvas.width, canvas.height)

    const photo = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.84))
    if (!photo) throw new Error('unreadable')
    if (photo.size > maxStoredPhotoBytes) throw new Error('too-large')
    return photo
  } catch (error) {
    if (error instanceof Error && ['invalid', 'too-large', 'unreadable'].includes(error.message)) {
      throw error
    }
    throw new Error('unreadable')
  } finally {
    URL.revokeObjectURL(sourceUrl)
  }
}

async function readJson(response, t) {
  if (!response.headers.get('content-type')?.includes('application/json')) {
    throw new Error(t.adminInvalidResponse)
  }
  let result
  try {
    result = await response.json()
  } catch {
    throw new Error(t.adminInvalidResponse)
  }
  if (!result || typeof result !== 'object' || Array.isArray(result)) {
    throw new Error(t.adminInvalidResponse)
  }
  return result
}

function ProtectedChatHistoryImage({ messageId, token, alt }) {
  const placeholderRef = useRef(null)
  const [source, setSource] = useState('')
  const [failed, setFailed] = useState(false)
  const [shouldLoad, setShouldLoad] = useState(false)
  const shouldDeferLoad = typeof window.IntersectionObserver === 'function'

  useEffect(() => {
    const placeholder = placeholderRef.current
    if (!placeholder || !shouldDeferLoad) return undefined

    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        setShouldLoad(true)
        observer.disconnect()
      }
    }, { rootMargin: '200px' })
    observer.observe(placeholder)
    return () => observer.disconnect()
  }, [messageId, shouldDeferLoad])

  useEffect(() => {
    if ((shouldDeferLoad && !shouldLoad) || !messageId || !token) return undefined
    const controller = new AbortController()
    let active = true
    let objectUrl = ''
    fetch(apiUrl(`/api/admin/chat-messages/${encodeURIComponent(messageId)}/image`), {
      headers: { Authorization: `Bearer ${token}` },
      signal: controller.signal,
    })
      .then((response) => {
        if (!response.ok) throw new Error('Chat image request failed.')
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
  }, [alt, messageId, shouldDeferLoad, shouldLoad, token])

  return source
    ? <img className="admin-chat-image" src={source} alt={alt} />
    : (
      <span
        ref={placeholderRef}
        className="admin-chat-image-label"
        role="img"
        aria-label={alt}
      >
        {shouldDeferLoad && shouldLoad && !failed ? '…' : alt}
      </span>
    )
}

function AdminDashboard({ language, t, onLanguageChange, defaultPortrait }) {
  const [credentials, setCredentials] = useState({ username: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [theme, setTheme] = useState(
    () => window.localStorage.getItem('portfolio-theme') || 'dark',
  )
  const [token, setToken] = useState('')
  const [messages, setMessages] = useState([])
  const [chatMessages, setChatMessages] = useState([])
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [chatHistoryError, setChatHistoryError] = useState('')
  const [isLoadingChatHistory, setIsLoadingChatHistory] = useState(false)
  const [deletingMessageId, setDeletingMessageId] = useState('')
  const [chatInviteeName, setChatInviteeName] = useState('')
  const [chatInviteUrl, setChatInviteUrl] = useState('')
  const [chatInviteError, setChatInviteError] = useState('')
  const [chatInviteStatus, setChatInviteStatus] = useState('')
  const [isCreatingChatInvite, setIsCreatingChatInvite] = useState(false)
  const [selectedPhoto, setSelectedPhoto] = useState(null)
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState('')
  const [profilePhotoUrl, setProfilePhotoUrl] = useState(apiUrl('/api/profile-photo'))
  const [photoError, setPhotoError] = useState('')
  const [photoSaved, setPhotoSaved] = useState(false)
  const [isSavingPhoto, setIsSavingPhoto] = useState(false)
  const [cameraStream, setCameraStream] = useState(null)
  const videoRef = useRef(null)

  useEffect(() => {
    window.localStorage.setItem('portfolio-theme', theme)
  }, [theme])

  useEffect(() => {
    if (!photoPreviewUrl) return undefined
    return () => URL.revokeObjectURL(photoPreviewUrl)
  }, [photoPreviewUrl])

  useEffect(() => {
    if (!cameraStream) return undefined
    const videoElement = videoRef.current
    if (videoElement) videoElement.srcObject = cameraStream
    return () => {
      cameraStream.getTracks().forEach((track) => track.stop())
      if (videoElement) videoElement.srcObject = null
    }
  }, [cameraStream])

  const loadMessages = useCallback(async (sessionToken) => {
    setIsLoading(true)
    setError('')
    try {
      const response = await fetch(apiUrl('/api/admin/messages'), {
        headers: { Authorization: `Bearer ${sessionToken}` },
      })
      const result = await readJson(response, t)
      if (!response.ok) {
        if (response.status === 401) {
          setToken('')
          setMessages([])
          setChatMessages([])
          throw new Error(t.adminSessionExpired)
        }
        const message = response.status === 503
          ? t.adminBackendUnavailable
          : response.status === 429
            ? t.adminTooMany
            : t.adminLoadError
        throw new Error(message)
      }
      if (!Array.isArray(result.messages)) throw new Error(t.adminInvalidMessageList)
      setMessages(result.messages)
    } catch (loadError) {
      setError(loadError instanceof TypeError ? t.adminBackendUnavailable : loadError.message)
    } finally {
      setIsLoading(false)
    }
  }, [t])

  const loadChatHistory = useCallback(async (sessionToken) => {
    setIsLoadingChatHistory(true)
    setChatHistoryError('')
    try {
      const response = await fetch(apiUrl('/api/admin/chat-messages'), {
        headers: { Authorization: `Bearer ${sessionToken}` },
      })
      const result = await readJson(response, t)
      if (!response.ok) {
        if (response.status === 401) {
          setToken('')
          setMessages([])
          setChatMessages([])
          throw new Error(t.adminSessionExpired)
        }
        throw new Error(response.status === 503 ? t.adminBackendUnavailable : t.adminChatHistoryError)
      }
      if (
        !Array.isArray(result.messages) ||
        !result.messages.every((message) =>
          message &&
          typeof message.id === 'string' &&
          typeof message.authorName === 'string' &&
          Array.isArray(message.reactions))
      ) {
        throw new Error(t.adminInvalidChatHistory)
      }
      setChatMessages(result.messages)
    } catch (historyError) {
      setChatHistoryError(historyError instanceof TypeError
        ? t.adminBackendUnavailable
        : historyError.message || t.adminChatHistoryError)
    } finally {
      setIsLoadingChatHistory(false)
    }
  }, [t])

  const signIn = async (event) => {
    event.preventDefault()
    setIsLoading(true)
    setError('')
    try {
      const response = await fetch(apiUrl('/api/admin/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials),
      })
      const result = await readJson(response, t)
      if (!response.ok) {
        const message = result.code === 'ADMIN_NOT_CONFIGURED'
          ? t.adminNotConfigured
          : response.status === 503
            ? t.adminBackendUnavailable
          : response.status === 401
            ? t.adminCredentialsIncorrect
            : response.status === 429
              ? t.adminTooMany
              : t.adminLoginError
        throw new Error(message)
      }
      if (typeof result.token !== 'string' || !result.token) {
        throw new Error(t.adminSignInResponseError)
      }
      setCredentials({ username: '', password: '' })
      setToken(result.token)
      await Promise.all([loadMessages(result.token), loadChatHistory(result.token)])
    } catch (loginError) {
      setError(loginError instanceof TypeError ? t.adminBackendUnavailable : loginError.message)
    } finally {
      setIsLoading(false)
    }
  }

  const selectPreparedPhoto = (photo) => {
    setSelectedPhoto(photo)
    setPhotoPreviewUrl(URL.createObjectURL(photo))
    setPhotoError('')
    setPhotoSaved(false)
  }

  const choosePhoto = async (event) => {
    const [file] = event.currentTarget.files
    event.currentTarget.value = ''
    if (!file) return
    setSelectedPhoto(null)
    setPhotoPreviewUrl('')
    setPhotoError('')
    setPhotoSaved(false)
    setCameraStream(null)
    try {
      selectPreparedPhoto(await prepareProfilePhoto(file))
    } catch (photoReadError) {
      setPhotoError(
        photoReadError.message === 'too-large'
          ? t.profilePhotoTooLarge
          : photoReadError.message === 'invalid'
            ? t.profilePhotoInvalid
            : t.profilePhotoReadFailed,
      )
    }
  }

  const startCamera = async () => {
    setPhotoError('')
    setPhotoSaved(false)
    if (!navigator.mediaDevices?.getUserMedia) {
      setPhotoError(t.profileCameraUnsupported)
      return
    }
    try {
      setCameraStream(await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
        audio: false,
      }))
    } catch (cameraError) {
      setPhotoError(
        cameraError.name === 'NotAllowedError' || cameraError.name === 'SecurityError'
          ? t.profileCameraDenied
          : t.profileCameraFailed,
      )
    }
  }

  const stopCamera = () => setCameraStream(null)

  const capturePhoto = () => {
    const video = videoRef.current
    if (!video?.videoWidth || !video.videoHeight) {
      setPhotoError(t.profileCameraFailed)
      return
    }

    const scale = Math.min(1, 1000 / Math.max(video.videoWidth, video.videoHeight))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(video.videoWidth * scale)
    canvas.height = Math.round(video.videoHeight * scale)
    const context = canvas.getContext('2d')
    if (!context) {
      setPhotoError(t.profilePhotoReadFailed)
      return
    }
    context.drawImage(video, 0, 0, canvas.width, canvas.height)
    canvas.toBlob((photo) => {
      if (!photo) {
        setPhotoError(t.profilePhotoReadFailed)
      } else if (photo.size > maxStoredPhotoBytes) {
        setPhotoError(t.profilePhotoTooLarge)
      } else {
        selectPreparedPhoto(photo)
        stopCamera()
      }
    }, 'image/jpeg', 0.84)
  }

  const uploadPhoto = async () => {
    if (!selectedPhoto) return
    setIsSavingPhoto(true)
    setPhotoError('')
    setPhotoSaved(false)
    try {
      const response = await fetch(apiUrl('/api/admin/profile-photo'), {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'image/jpeg',
        },
        body: selectedPhoto,
      })
      const result = await readJson(response, t)
      if (!response.ok) {
        if (response.status === 401) {
          setToken('')
          setMessages([])
          setChatMessages([])
          throw new Error(t.adminSessionExpired)
        }
        throw new Error(
          response.status === 413
            ? t.profilePhotoTooLarge
            : response.status === 429
              ? t.profilePhotoRateLimited
              : response.status === 400
                ? t.profilePhotoInvalid
                : t.profilePhotoUploadFailed,
        )
      }
      if (result.saved !== true) throw new Error(t.adminInvalidResponse)
      setSelectedPhoto(null)
      setPhotoPreviewUrl('')
      setProfilePhotoUrl(apiUrl(`/api/profile-photo?updated=${Date.now()}`))
      setPhotoSaved(true)
    } catch (uploadError) {
      setPhotoError(uploadError instanceof TypeError ? t.adminBackendUnavailable : uploadError.message)
    } finally {
      setIsSavingPhoto(false)
    }
  }

  const createChatInvite = async (event) => {
    event.preventDefault()
    setIsCreatingChatInvite(true)
    setChatInviteError('')
    setChatInviteStatus('')
    try {
      const response = await fetch(apiUrl('/api/admin/chat-invitations'), {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ inviteeName: chatInviteeName.trim() }),
      })
      const result = await readJson(response, t)
      if (!response.ok) {
        if (response.status === 401) {
          setToken('')
          setMessages([])
          throw new Error(t.adminSessionExpired)
        }
        throw new Error(result.message || t.chatInviteError)
      }
      if (typeof result.token !== 'string' || !result.token) {
        throw new Error(t.adminInvalidResponse)
      }
      const inviteUrl = new URL('/chat', window.location.origin)
      inviteUrl.searchParams.set('invite', result.token)
      setChatInviteUrl(inviteUrl.toString())
      setChatInviteeName('')
      setChatInviteStatus(t.chatInviteCreated)
    } catch (inviteError) {
      setChatInviteError(inviteError instanceof TypeError ? t.adminBackendUnavailable : inviteError.message)
    } finally {
      setIsCreatingChatInvite(false)
    }
  }

  const copyChatInvite = async () => {
    setChatInviteError('')
    setChatInviteStatus('')
    try {
      await navigator.clipboard.writeText(chatInviteUrl)
      setChatInviteStatus(t.chatInviteCopied)
    } catch {
      setChatInviteError(t.chatInviteCopyError)
    }
  }

  const deleteMessage = async (message) => {
    if (!window.confirm(t.adminDeleteConfirm)) return
    setDeletingMessageId(message.id)
    setError('')
    try {
      const response = await fetch(apiUrl(`/api/admin/messages/${encodeURIComponent(message.id)}`), {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      })
      const result = await readJson(response, t)
      if (!response.ok) {
        if (response.status === 401) {
          setToken('')
          setMessages([])
          throw new Error(t.adminSessionExpired)
        }
        const message = response.status === 503
          ? t.adminBackendUnavailable
          : response.status === 404
            ? t.adminDeleteNotFound
            : t.adminDeleteError
        throw new Error(message)
      }
      if (result.deleted !== true) throw new Error(t.adminInvalidResponse)
      setMessages((currentMessages) => currentMessages.filter((item) => item.id !== message.id))
    } catch (deleteError) {
      setError(deleteError instanceof TypeError ? t.adminBackendUnavailable : deleteError.message)
    } finally {
      setDeletingMessageId('')
    }
  }

  const signOut = async () => {
    let logoutMessage = ''
    if (token) {
      try {
        const response = await fetch(apiUrl('/api/admin/logout'), {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        })
        if (!response.ok) {
          logoutMessage = t.adminLogoutNotConfirmed
        }
      } catch (logoutError) {
        if (logoutError instanceof TypeError) {
          logoutMessage = t.adminLogoutUnavailable
        } else {
          throw logoutError
        }
      }
    }
    setToken('')
    setMessages([])
    setChatMessages([])
    setChatHistoryError('')
    setError(logoutMessage)
  }

  return (
    <div className={`app-shell admin-shell ${theme}`} lang={language} dir={language === 'ar' ? 'rtl' : 'ltr'}>
      <header className="site-header">
        <div className="container admin-header">
          <a className="wordmark" href="/">Abdu <span>Salim</span> MR Push</a>
          <div className="admin-header-actions">
            <label className="language-control">
              <span className="sr-only">{t.language}</span>
              <select value={language} onChange={(event) => onLanguageChange(event.target.value)} aria-label={t.language}>
                <option value="en">English</option>
                <option value="ar">العربية</option>
                <option value="fr">Français</option>
              </select>
            </label>
            <button
              className="icon-button theme-button"
              type="button"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              aria-label={theme === 'dark' ? t.themeLight : t.themeDark}
              title={t.themeToggle}
            >
              {theme === 'dark' ? '🌙' : '☀️'}
            </button>
            <a className="admin-back-link" href="/">{t.adminBack}</a>
          </div>
        </div>
      </header>
      <main className="container admin-main">
        {!token ? (
          <section className="admin-login panel">
            <p className="eyebrow">{t.adminArea}</p>
            <h1>{t.adminTitle}</h1>
            <p className="admin-intro">{t.adminLoginIntro}</p>
            <form className="contact-form" onSubmit={signIn}>
              <label>
                {t.adminUsername}
                <input
                  autoComplete="username"
                  value={credentials.username}
                  onChange={(event) => setCredentials({ ...credentials, username: event.target.value })}
                  required
                />
              </label>
              <label>
                {t.adminPassword}
                <span className="password-field">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={credentials.password}
                    onChange={(event) => setCredentials({ ...credentials, password: event.target.value })}
                    required
                  />
                  <button
                    className="password-toggle"
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? t.adminHidePassword : t.adminShowPassword}
                    aria-pressed={showPassword}
                    title={showPassword ? t.adminHidePassword : t.adminShowPassword}
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" />
                      <circle cx="12" cy="12" r="3" />
                      {showPassword && <path d="m3 3 18 18" />}
                    </svg>
                  </button>
                </span>
              </label>
              {error && <p className="contact-status error" role="alert">{error}</p>}
              <button className="button button-primary" type="submit" disabled={isLoading}>
                {isLoading ? t.adminSigningIn : t.adminSignIn}
              </button>
            </form>
          </section>
        ) : (
          <section className="admin-dashboard">
            <div className="admin-title-row">
              <div>
                <p className="eyebrow">{t.adminArea}</p>
                <h1>{t.adminMessagesTitle}</h1>
                <p className="admin-intro">{t.adminMessagesIntro}</p>
              </div>
              <div className="admin-actions">
                <button
                  className="button button-secondary"
                  type="button"
                  onClick={() => {
                    void loadMessages(token)
                    void loadChatHistory(token)
                  }}
                  disabled={isLoading || isLoadingChatHistory}
                >
                  {isLoading || isLoadingChatHistory ? t.adminRefreshing : t.adminRefresh}
                </button>
                <button className="button button-quiet" type="button" onClick={signOut}>{t.adminSignOut}</button>
              </div>
            </div>
            {error && <p className="contact-status error" role="alert">{error}</p>}
            <div className="admin-summary panel">
              <span className="admin-summary-icon" aria-hidden="true">✉</span>
              <div><strong>{messages.length}</strong><span>{t.adminRecent}</span></div>
              <small>{t.adminLatest}</small>
            </div>
            <section className="admin-chat-invite panel" aria-labelledby="chat-invite-title">
              <div>
                <p className="eyebrow">{t.chatInviteTitle}</p>
                <h2 id="chat-invite-title">{t.chatInviteTitle}</h2>
                <p>{t.chatInviteDescription}</p>
                <a className="button button-secondary admin-chat-open" href="/chat">{t.chatInviteOpen}</a>
              </div>
              <form onSubmit={createChatInvite}>
                <label htmlFor="chat-invitee-name">{t.chatInviteeName}</label>
                <div className="admin-chat-invite-controls">
                  <input
                    id="chat-invitee-name"
                    maxLength={80}
                    required
                    value={chatInviteeName}
                    onChange={(event) => setChatInviteeName(event.target.value)}
                  />
                  <button className="button button-primary" type="submit" disabled={isCreatingChatInvite || !chatInviteeName.trim()}>
                    {isCreatingChatInvite ? t.chatInviteCreating : t.chatInviteCreate}
                  </button>
                </div>
              </form>
              {chatInviteUrl && (
                <div className="admin-chat-invite-link">
                  <input aria-label={t.chatInviteTitle} readOnly value={chatInviteUrl} />
                  <button className="button button-secondary" type="button" onClick={copyChatInvite}>
                    {t.chatInviteCopy}
                  </button>
                </div>
              )}
              {chatInviteError && <p className="contact-status error" role="alert">{chatInviteError}</p>}
              {chatInviteStatus && <p className="contact-status success" role="status">{chatInviteStatus}</p>}
            </section>
            <section className="admin-photo-panel panel" aria-labelledby="profile-photo-title">
              <img
                className="admin-photo-preview"
                src={photoPreviewUrl || profilePhotoUrl}
                alt={t.profilePhotoAlt}
                onError={() => setProfilePhotoUrl((current) => current === defaultPortrait ? current : defaultPortrait)}
              />
              <div className="admin-photo-content">
                <div>
                  <h2 id="profile-photo-title">{t.profilePhotoTitle}</h2>
                  <p>{t.profilePhotoDescription}</p>
                </div>
                <div className="admin-photo-controls">
                  <label className="button button-secondary admin-photo-file">
                    {t.profilePhotoChoose}
                    <input type="file" accept="image/*" onChange={choosePhoto} disabled={isSavingPhoto} />
                  </label>
                  {cameraStream ? (
                    <>
                      <button className="button button-secondary" type="button" onClick={capturePhoto} disabled={isSavingPhoto}>
                        {t.profilePhotoCapture}
                      </button>
                      <button className="button button-quiet" type="button" onClick={stopCamera}>
                        {t.profilePhotoCancelCamera}
                      </button>
                    </>
                  ) : (
                    <button className="button button-secondary" type="button" onClick={startCamera} disabled={isSavingPhoto}>
                      {t.profilePhotoTake}
                    </button>
                  )}
                  <button className="button button-primary" type="button" onClick={uploadPhoto} disabled={!selectedPhoto || isSavingPhoto}>
                    {isSavingPhoto ? t.profilePhotoUploading : t.profilePhotoUpload}
                  </button>
                </div>
                {cameraStream && (
                  <video className="admin-photo-camera" ref={videoRef} autoPlay muted playsInline />
                )}
                {photoError && <p className="contact-status error" role="alert">{photoError}</p>}
                {photoSaved && <p className="contact-status success" role="status">{t.profilePhotoSaved}</p>}
              </div>
            </section>
            {isLoading && messages.length === 0 ? (
              <p className="admin-empty panel">{t.adminLoading}</p>
            ) : messages.length === 0 ? (
              <p className="admin-empty panel">{t.adminEmpty}</p>
            ) : (
              <div className="admin-message-list">
                {messages.map((message) => (
                  <article className="admin-message panel" key={message.id}>
                    <div className="admin-message-heading">
                      <div className="admin-avatar" aria-hidden="true">
                        {message.name.slice(0, 1).toUpperCase()}
                      </div>
                      <div className="admin-sender">
                        <h2>{message.name}</h2>
                        <a href={`mailto:${message.email}`}>{message.email}</a>
                      </div>
                      <time dateTime={message.createdAt}>
                        {new Date(message.createdAt).toLocaleString(language)}
                      </time>
                      <button
                        className="button button-danger admin-delete-button"
                        type="button"
                        onClick={() => deleteMessage(message)}
                        disabled={deletingMessageId !== ''}
                        aria-label={t.adminDeleteMessage}
                        title={t.adminDeleteMessage}
                      >
                        <span aria-hidden="true">🗑</span>
                        {deletingMessageId === message.id ? t.adminDeleting : t.adminDeleteMessage}
                      </button>
                    </div>
                    <p className="admin-message-body">{message.message}</p>
                  </article>
                ))}
              </div>
            )}
            <section className="admin-chat-history" aria-labelledby="admin-chat-history-title">
              <div className="admin-chat-history-heading">
                <div>
                  <p className="eyebrow">{t.chatInviteTitle}</p>
                  <h2 id="admin-chat-history-title">{t.adminChatHistory}</h2>
                  <p>{t.adminChatHistoryIntro}</p>
                </div>
                <span className="chat-message-count">{chatMessages.length}</span>
              </div>
              {chatHistoryError && <p className="contact-status error" role="alert">{chatHistoryError}</p>}
              {isLoadingChatHistory && chatMessages.length === 0 ? (
                <p className="admin-empty panel">{t.adminChatHistoryLoading}</p>
              ) : chatMessages.length === 0 ? (
                <p className="admin-empty panel">{t.adminChatHistoryEmpty}</p>
              ) : (
                <div className="admin-chat-history-list">
                  {chatMessages.map((message) => (
                    <article className="admin-chat-history-message panel" key={message.id}>
                      <div className="admin-chat-history-message-heading">
                        <div className="admin-avatar" aria-hidden="true">
                          {message.authorName.slice(0, 1).toUpperCase()}
                        </div>
                        <strong>{message.authorName}</strong>
                        <time dateTime={message.createdAt}>
                          {new Date(message.createdAt).toLocaleString(language)}
                        </time>
                      </div>
                      {message.text && <p className="admin-chat-history-body">{message.text}</p>}
                      {message.hasImage && (
                        <ProtectedChatHistoryImage
                          token={token}
                          messageId={message.id}
                          alt={t.adminChatImage}
                        />
                      )}
                      {message.reactions.length > 0 ? (
                        <ul className="admin-chat-history-reactions">
                          {message.reactions.map((reaction) => (
                            <li key={`${reaction.memberId}-${reaction.emoji}`}>
                              <span aria-hidden="true">{reaction.emoji}</span>
                              <span>{reaction.memberName}</span>
                              {reaction.updatedAt && (
                                <time dateTime={reaction.updatedAt}>
                                  {new Date(reaction.updatedAt).toLocaleTimeString(language, {
                                    hour: 'numeric',
                                    minute: '2-digit',
                                  })}
                                </time>
                              )}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <small className="admin-chat-no-reactions">{t.adminChatNoReactions}</small>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </section>
          </section>
        )}
      </main>
    </div>
  )
}

export default AdminDashboard
