import { useEffect, useMemo, useRef, useState } from 'react'
import { getAuthToken } from '../utils/authStorage'
import { captureVideoFrameDataUrl, compressWorkPhoto } from '../utils/imageUtils'
import { buildPhoneLinks } from '../utils/phoneUtils'
import VerifiedBadge from './VerifiedBadge'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8082'

function formatChatTime(iso) {
  if (!iso) return ''
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Colombo',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(new Date(iso))
  } catch {
    return ''
  }
}

function formatConversationStamp(iso) {
  if (!iso) return ''
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Colombo',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(new Date(iso))
  } catch {
    return ''
  }
}

function MessagesPage({
  currentUser,
  isVerifiedTech,
  jobs = [],
  chatSummariesByJobId = {},
  selectedJobId,
  onSelectJobId,
  onMessagesSeen,
  onBackToActivity,
  resolveTechnicianPhone,
}) {
  const [chatSearch, setChatSearch] = useState('')
  const [threadState, setThreadState] = useState({ jobId: null, rows: [] })
  const [draft, setDraft] = useState('')
  const [sending, setSending] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [pendingAttachment, setPendingAttachment] = useState(null)
  const [cameraOpen, setCameraOpen] = useState(false)
  const [previewImage, setPreviewImage] = useState(null)
  const [isSelfOnline, setIsSelfOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  )
  const bottomRef = useRef(null)
  const photoInputRef = useRef(null)
  const fileInputRef = useRef(null)
  const cameraVideoRef = useRef(null)
  const cameraStreamRef = useRef(null)

  const releaseCameraTracks = () => {
    if (cameraStreamRef.current) {
      cameraStreamRef.current.getTracks().forEach((track) => track.stop())
      cameraStreamRef.current = null
    }
    if (cameraVideoRef.current) {
      cameraVideoRef.current.srcObject = null
    }
  }

  const stopCamera = () => {
    releaseCameraTracks()
    setCameraOpen(false)
  }

  useEffect(() => {
    const goOnline = () => setIsSelfOnline(true)
    const goOffline = () => setIsSelfOnline(false)
    window.addEventListener('online', goOnline)
    window.addEventListener('offline', goOffline)
    return () => {
      window.removeEventListener('online', goOnline)
      window.removeEventListener('offline', goOffline)
      releaseCameraTracks()
    }
  }, [])

  // Group all jobs with the same counterpart user into ONE single conversation
  const conversations = useMemo(() => {
    const q = chatSearch.trim().toLowerCase()
    const eligible = jobs.filter((job) => {
      const summary = chatSummariesByJobId[job.id]
      return (
        job.status === 'ACCEPTED' ||
        job.status === 'COMPLETED' ||
        Boolean(summary?.lastMessage)
      )
    })

    const groups = new Map()
    eligible.forEach((job) => {
      const summary = chatSummariesByJobId[job.id] || {}
      const partnerId =
        summary.partnerId ||
        (isVerifiedTech ? job.customerId : job.technicianId || job.targetTechnicianId) ||
        null
      const counterpartName =
        summary.partnerName ||
        (isVerifiedTech
          ? job.customerName || 'Customer'
          : job.technicianName || job.targetTechnicianName || 'Technician')
      const partnerKey = partnerId
        ? `u-${partnerId}`
        : `n-${counterpartName.trim().toLowerCase()}`

      const rawPhone = isVerifiedTech
        ? job.customerPhone
        : job.technicianPhone || (resolveTechnicianPhone ? resolveTechnicianPhone(job) : '')
      const jobTime = summary.lastMessageAt || job.acceptedAt || job.createdAt || ''

      if (!groups.has(partnerKey)) {
        groups.set(partnerKey, {
          partnerKey,
          partnerId,
          job,
          jobIds: [job.id],
          categories: new Set([job.category].filter(Boolean)),
          ongoingCount: job.status === 'ACCEPTED' ? 1 : 0,
          doneCount: job.status === 'COMPLETED' ? 1 : 0,
          counterpartName,
          counterpartPhoto: summary.partnerPhoto || '',
          counterpartOnline: Boolean(summary.partnerOnline),
          phoneLinks: buildPhoneLinks(rawPhone),
          unreadCount: Number(summary.unreadCount) || 0,
          lastMessage: summary.lastMessage || '',
          lastSenderName: summary.lastSenderName || '',
          lastTimestamp: jobTime,
        })
      } else {
        const entry = groups.get(partnerKey)
        entry.jobIds.push(job.id)
        if (job.category) entry.categories.add(job.category)
        if (job.status === 'ACCEPTED') entry.ongoingCount += 1
        if (job.status === 'COMPLETED') entry.doneCount += 1
        entry.unreadCount += Number(summary.unreadCount) || 0
        if (!entry.counterpartPhoto && summary.partnerPhoto) {
          entry.counterpartPhoto = summary.partnerPhoto
        }
        if (summary.partnerOnline) {
          entry.counterpartOnline = true
        }
        if (!entry.phoneLinks && rawPhone) {
          entry.phoneLinks = buildPhoneLinks(rawPhone)
        }
        // Keep the latest job / latest message at the top
        if (String(jobTime).localeCompare(String(entry.lastTimestamp || '')) > 0) {
          entry.lastTimestamp = jobTime
          entry.job = job
        }
        if (summary.lastMessage && (!entry.lastMessage || String(summary.lastMessageAt || '').localeCompare(String(entry.lastTimestamp || '')) >= 0)) {
          entry.lastMessage = summary.lastMessage
          entry.lastSenderName = summary.lastSenderName || ''
        }
      }
    })

    const list = Array.from(groups.values()).map((entry) => {
      const catList = Array.from(entry.categories).join(', ')
      const jobStatusLabel =
        entry.ongoingCount > 0
          ? `${entry.ongoingCount} Ongoing`
          : entry.doneCount > 0
            ? `${entry.doneCount} Completed`
            : 'Active'
      return {
        ...entry,
        subtitleLabel: `${catList} • ${jobStatusLabel}`,
        previewText: entry.lastMessage || 'Tap to start messaging...',
        bothOnline: isSelfOnline && entry.counterpartOnline,
      }
    })

    list.sort((a, b) => {
      if (b.unreadCount !== a.unreadCount) return b.unreadCount - a.unreadCount
      return String(b.lastTimestamp || '').localeCompare(String(a.lastTimestamp || ''))
    })

    if (!q) return list
    return list.filter(
      (c) =>
        c.counterpartName.toLowerCase().includes(q) ||
        c.subtitleLabel.toLowerCase().includes(q) ||
        c.job.title?.toLowerCase().includes(q)
    )
  }, [jobs, chatSummariesByJobId, chatSearch, isVerifiedTech, resolveTechnicianPhone, isSelfOnline])

  const activeConversation = useMemo(() => {
    if (conversations.length === 0) return null
    return (
      conversations.find((c) => c.jobIds.includes(selectedJobId)) || conversations[0]
    )
  }, [conversations, selectedJobId])

  const activeJobId = activeConversation?.job?.id || null
  const isThreadLoaded = activeJobId !== null && threadState.jobId === activeJobId
  const activeMessages = isThreadLoaded ? threadState.rows : []
  const loadingThread = activeJobId !== null && !isThreadLoaded

  useEffect(() => {
    const token = getAuthToken()
    if (!token || !activeJobId) return

    let active = true
    const loadThread = () => {
      fetch(`${API_BASE_URL}/api/jobs/${activeJobId}/messages`, {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((rows) => {
          if (!active || !Array.isArray(rows)) return
          setThreadState({ jobId: activeJobId, rows })
          if (onMessagesSeen) onMessagesSeen(activeJobId)
        })
        .catch(() => {})
    }

    loadThread()
    const timer = setInterval(loadThread, 2000)
    return () => {
      active = false
      clearInterval(timer)
    }
  }, [activeJobId, onMessagesSeen])

  const mobileThreadOpen = Boolean(selectedJobId && activeConversation)

  useEffect(() => {
    if (!mobileThreadOpen && typeof window !== 'undefined' && window.innerWidth <= 900) return
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [activeMessages.length, activeJobId, mobileThreadOpen])

  const openCamera = async () => {
    setErrorMsg('')
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setErrorMsg('Live camera is not supported on this browser or device.')
      return
    }
    try {
      releaseCameraTracks()
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      })
      cameraStreamRef.current = stream
      setCameraOpen(true)
      requestAnimationFrame(() => {
        if (cameraVideoRef.current) {
          cameraVideoRef.current.srcObject = stream
          cameraVideoRef.current.play().catch(() => {})
        }
      })
    } catch {
      setErrorMsg('Camera access was denied or no camera was detected.')
    }
  }

  const captureCameraPhoto = () => {
    const dataUrl = captureVideoFrameDataUrl(cameraVideoRef.current, 720)
    if (!dataUrl) {
      setErrorMsg('Camera preview is still loading. Please try again.')
      return
    }
    setPendingAttachment({
      name: `camera-${Date.now()}.jpg`,
      type: 'image/jpeg',
      data: dataUrl,
    })
    stopCamera()
  }

  const handlePhotoPicked = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setErrorMsg('Please select a valid image file.')
      return
    }
    setErrorMsg('')
    try {
      const dataUrl = await compressWorkPhoto(file, 720)
      setPendingAttachment({
        name: file.name || `photo-${Date.now()}.jpg`,
        type: 'image/jpeg',
        data: dataUrl,
      })
    } catch {
      setErrorMsg('Could not read the selected photo.')
    }
  }

  const handleFilePicked = (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg('File size must be 5 MB or less.')
      return
    }
    setErrorMsg('')
    if (file.type.startsWith('image/')) {
      compressWorkPhoto(file, 720)
        .then((dataUrl) => {
          setPendingAttachment({
            name: file.name || `photo-${Date.now()}.jpg`,
            type: 'image/jpeg',
            data: dataUrl,
          })
        })
        .catch(() => setErrorMsg('Could not process image file.'))
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        setErrorMsg('Could not read selected file.')
        return
      }
      setPendingAttachment({
        name: file.name || 'attachment',
        type: file.type || 'application/octet-stream',
        data: reader.result,
      })
    }
    reader.onerror = () => setErrorMsg('Could not read selected file.')
    reader.readAsDataURL(file)
  }

  const handleSend = async (e) => {
    e.preventDefault()
    const trimmed = draft.trim()
    if ((!trimmed && !pendingAttachment) || !activeJobId || sending) return
    const token = getAuthToken()
    if (!token) return

    setSending(true)
    setErrorMsg('')
    try {
      const res = await fetch(`${API_BASE_URL}/api/jobs/${activeJobId}/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          content: trimmed,
          ...(pendingAttachment
            ? {
                attachmentName: pendingAttachment.name,
                attachmentType: pendingAttachment.type,
                attachmentData: pendingAttachment.data,
              }
            : {}),
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setErrorMsg(data.message || 'Could not send message.')
        return
      }
      setThreadState((prev) => ({
        jobId: activeJobId,
        rows: prev.jobId === activeJobId ? [...prev.rows, data] : [data],
      }))
      setDraft('')
      setPendingAttachment(null)
      if (onMessagesSeen) onMessagesSeen(activeJobId, data)
    } catch {
      setErrorMsg('Network error while sending message.')
    } finally {
      setSending(false)
    }
  }

  return (
    <section className="dash-section">
      <div className="msg-page-header">
        <div>
          <h2 className="dash-page-title">Messages</h2>
          <p className="notif-sub">
            Direct conversations with your {isVerifiedTech ? 'customers' : 'technicians'}
          </p>
        </div>
        <button type="button" className="tech-pro-link-btn" onClick={onBackToActivity}>
          &larr; Back to Activity
        </button>
      </div>

      {conversations.length === 0 ? (
        <div className="dash-panel">
          <p className="dash-empty-text">
            No active job conversations yet. Once a service request is accepted, you can chat here.
          </p>
        </div>
      ) : (
        <div className={`msg-split-shell ${mobileThreadOpen ? 'mobile-thread-open' : ''}`}>
          {/* Left Column: Unified One-Per-Person Conversation List */}
          <aside className="msg-sidebar-pane">
            <div className="msg-sidebar-search">
              <input
                type="search"
                value={chatSearch}
                onChange={(e) => setChatSearch(e.target.value)}
                placeholder="Search chats..."
                aria-label="Search conversations"
              />
            </div>

            <div className="msg-convo-list">
              {conversations.map((conv) => {
                const isActive = conv.job.id === activeJobId
                return (
                  <button
                    key={conv.partnerKey}
                    type="button"
                    className={`msg-convo-row ${isActive ? 'active' : ''} ${
                      conv.unreadCount > 0 ? 'has-unread' : ''
                    }`}
                    onClick={() => {
                      stopCamera()
                      setPendingAttachment(null)
                      setErrorMsg('')
                      if (onSelectJobId) onSelectJobId(conv.job.id)
                    }}
                  >
                    <div className="msg-avatar-wrap">
                      {conv.counterpartPhoto ? (
                        <img
                          className="msg-convo-avatar-img"
                          src={conv.counterpartPhoto}
                          alt={conv.counterpartName}
                        />
                      ) : (
                        <div className="msg-convo-avatar">
                          {conv.counterpartName.charAt(0).toUpperCase()}
                        </div>
                      )}
                      {conv.bothOnline && <span className="msg-online-dot" title="Online" />}
                    </div>

                    <div className="msg-convo-body">
                      <div className="msg-convo-top">
                        <strong className="msg-convo-name">
                          {conv.counterpartName}
                          {!isVerifiedTech && <VerifiedBadge size={13} />}
                        </strong>
                        <span className="msg-convo-time">
                          {formatConversationStamp(conv.lastTimestamp)}
                        </span>
                      </div>
                      <div className="msg-convo-job">{conv.subtitleLabel}</div>
                      <div className="msg-convo-bottom">
                        <span className="msg-convo-preview">{conv.previewText}</span>
                        {conv.unreadCount > 0 && (
                          <span className="msg-unread-badge">{conv.unreadCount}</span>
                        )}
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          </aside>

          {/* Right Column: Live Chat Thread */}
          <div className="msg-thread-pane">
            {activeConversation && (
              <>
                <div className="msg-thread-head">
                  <div className="msg-thread-user">
                    <button
                      type="button"
                      className="msg-mobile-back-btn"
                      onClick={() => {
                        stopCamera()
                        setPendingAttachment(null)
                        setErrorMsg('')
                        if (onSelectJobId) onSelectJobId(null)
                      }}
                      aria-label="Back to conversations"
                      title="Back"
                    >
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <polyline points="15 18 9 12 15 6" />
                      </svg>
                    </button>
                    <div className="msg-avatar-wrap">
                      {activeConversation.counterpartPhoto ? (
                        <img
                          className="msg-convo-avatar-img lg"
                          src={activeConversation.counterpartPhoto}
                          alt={activeConversation.counterpartName}
                        />
                      ) : (
                        <div className="msg-convo-avatar lg">
                          {activeConversation.counterpartName.charAt(0).toUpperCase()}
                        </div>
                      )}
                      {activeConversation.bothOnline && (
                        <span className="msg-online-dot" title="Online" />
                      )}
                    </div>
                    <div>
                      <div className="job-chat-title-row">
                        <h3>
                          {activeConversation.counterpartName}
                          {!isVerifiedTech && <VerifiedBadge size={15} />}
                        </h3>
                        {activeConversation.bothOnline && (
                          <span className="msg-inline-online" title="Connected & Online">
                            <span className="msg-inline-dot" />
                            Online
                          </span>
                        )}
                      </div>
                      <p className="job-chat-sub">
                        {activeConversation.subtitleLabel} &bull;{' '}
                        {activeConversation.job.town ? `${activeConversation.job.town}, ` : ''}
                        {activeConversation.job.district}
                      </p>
                    </div>
                  </div>

                  {activeConversation.phoneLinks && (
                    <div className="msg-head-contact-actions">
                      <a href={activeConversation.phoneLinks.telHref} className="contact-action-btn call">
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                        </svg>
                        <span>Call</span>
                      </a>
                      <a
                        href={activeConversation.phoneLinks.waHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="contact-action-btn whatsapp"
                      >
                        <span>WhatsApp</span>
                      </a>
                    </div>
                  )}
                </div>

                <div className="msg-thread-messages">
                  {loadingThread ? (
                    <div className="job-chat-empty">Loading conversation...</div>
                  ) : activeMessages.length === 0 ? (
                    <div className="job-chat-empty">
                      No messages yet. Say hello to coordinate arrival time, location, or repair details.
                    </div>
                  ) : (
                    activeMessages.map((msg) => {
                      const isMine = msg.senderId === currentUser?.id
                      const hasAttachment = Boolean(msg.attachmentData)
                      const isImageAttachment =
                        hasAttachment && Boolean(msg.attachmentType?.startsWith('image/'))
                      return (
                        <div key={msg.id} className={`job-chat-bubble-row ${isMine ? 'mine' : 'theirs'}`}>
                          <div className={`job-chat-bubble ${isMine ? 'mine' : 'theirs'}`}>
                            <div className="job-chat-meta">
                              <span>{isMine ? 'You' : msg.senderName}</span>
                              <span>{formatChatTime(msg.createdAt)}</span>
                            </div>
                            {isImageAttachment && (
                              <button
                                type="button"
                                className="job-chat-photo-btn"
                                onClick={() =>
                                  setPreviewImage({
                                    src: msg.attachmentData,
                                    name: msg.attachmentName || 'chat-photo.jpg',
                                  })
                                }
                              >
                                <img
                                  src={msg.attachmentData}
                                  alt={msg.attachmentName || 'Shared photo'}
                                  className="job-chat-photo"
                                />
                              </button>
                            )}
                            {hasAttachment && !isImageAttachment && (
                              <a
                                className={`job-chat-file-card ${isMine ? 'mine' : 'theirs'}`}
                                href={msg.attachmentData}
                                download={msg.attachmentName || 'attachment'}
                              >
                                <svg
                                  width="18"
                                  height="18"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  aria-hidden="true"
                                >
                                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                  <polyline points="14 2 14 8 20 8" />
                                  <line x1="12" y1="18" x2="12" y2="12" />
                                  <polyline points="9 15 12 18 15 15" />
                                </svg>
                                <span className="job-chat-file-name">
                                  {msg.attachmentName || 'Download file'}
                                </span>
                              </a>
                            )}
                            {msg.content && <p>{msg.content}</p>}
                          </div>
                        </div>
                      )
                    })
                  )}
                  <div ref={bottomRef} />
                </div>

                {errorMsg && (
                  <div className="tech-form-error" style={{ margin: '0 16px 8px' }}>
                    {errorMsg}
                  </div>
                )}

                {cameraOpen && (
                  <div className="job-chat-camera-panel">
                    <video
                      ref={cameraVideoRef}
                      autoPlay
                      playsInline
                      muted
                      className="job-chat-camera-video"
                    />
                    <div className="job-chat-camera-actions">
                      <button
                        type="button"
                        className="job-chat-capture-btn"
                        onClick={captureCameraPhoto}
                      >
                        Capture Photo
                      </button>
                      <button
                        type="button"
                        className="job-chat-cancel-btn"
                        onClick={stopCamera}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                {pendingAttachment && !cameraOpen && (
                  <div className="job-chat-pending-bar">
                    <div className="job-chat-pending-info">
                      {pendingAttachment.type.startsWith('image/') ? (
                        <img
                          src={pendingAttachment.data}
                          alt={pendingAttachment.name}
                          className="job-chat-pending-thumb"
                        />
                      ) : (
                        <span className="job-chat-pending-file-icon" aria-hidden="true">
                          <svg
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                            <polyline points="14 2 14 8 20 8" />
                          </svg>
                        </span>
                      )}
                      <span className="job-chat-pending-name">{pendingAttachment.name}</span>
                    </div>
                    <button
                      type="button"
                      className="job-chat-cancel-btn"
                      onClick={() => setPendingAttachment(null)}
                    >
                      Remove
                    </button>
                  </div>
                )}

                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={handlePhotoPicked}
                />
                <input
                  ref={fileInputRef}
                  type="file"
                  hidden
                  onChange={handleFilePicked}
                />

                <form className="job-chat-composer" onSubmit={handleSend}>
                  <button
                    type="button"
                    className="job-chat-attach-btn"
                    title="Attach file (max 5 MB)"
                    aria-label="Attach file"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <svg
                      width="17"
                      height="17"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    className="job-chat-attach-btn"
                    title="Send photo"
                    aria-label="Send photo"
                    onClick={() => photoInputRef.current?.click()}
                  >
                    <svg
                      width="17"
                      height="17"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                      <circle cx="8.5" cy="8.5" r="1.5" />
                      <polyline points="21 15 16 10 5 21" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    className={`job-chat-attach-btn ${cameraOpen ? 'active' : ''}`}
                    title="Take photo now"
                    aria-label="Take photo now"
                    onClick={() => (cameraOpen ? stopCamera() : openCamera())}
                  >
                    <svg
                      width="17"
                      height="17"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                      <circle cx="12" cy="13" r="4" />
                    </svg>
                  </button>
                  <input
                    type="text"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder={
                      pendingAttachment
                        ? 'Add a caption (optional)...'
                        : `Message ${activeConversation.counterpartName}...`
                    }
                    maxLength={1000}
                  />
                  <button
                    type="submit"
                    className="job-chat-send-btn"
                    disabled={sending || (!draft.trim() && !pendingAttachment)}
                  >
                    {sending ? 'Sending...' : 'Send →'}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}

      {previewImage && (
        <div
          className="job-chat-lightbox-backdrop"
          onClick={() => setPreviewImage(null)}
        >
          <div
            className="job-chat-lightbox-card"
            onClick={(e) => e.stopPropagation()}
          >
            <img src={previewImage.src} alt={previewImage.name} />
            <div className="job-chat-lightbox-actions">
              <span>{previewImage.name}</span>
              <div className="job-chat-lightbox-btns">
                <a
                  href={previewImage.src}
                  download={previewImage.name}
                  className="job-chat-capture-btn"
                >
                  Download
                </a>
                <button
                  type="button"
                  className="job-chat-cancel-btn"
                  onClick={() => setPreviewImage(null)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}

export default MessagesPage
