import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import logoNavy from '../assets/fixlanka-logo-navy.png'
import techniciansImg from '../assets/technicians.png'
import verifiedBadgeImg from '../assets/verified-badge.png'
import welcomeTechImg from '../assets/welcome-technician.png'
import { normalizeBackendCategories, SERVICES } from '../constants/services'
import AccountSection from './AccountSection'
import BecomeTechnician from './BecomeTechnician'
import CustomerTechnicianFinder from './CustomerTechnicianFinder'
import FaqSection from './FaqSection'
import HomeAboutSection from './HomeAboutSection'
import HomePromoBanners from './HomePromoBanners'
import MessagesPage from './MessagesPage'
import NotificationsPanel from './NotificationsPanel'
import {
  TechnicianShowcaseSection,
  TechnicianWorkHistoryCard,
} from './TechnicianPortfolioMap'
import VerifiedBadge from './VerifiedBadge'
import { getAuthToken } from '../utils/authStorage'
import { captureVideoFrameDataUrl, compressWorkPhoto } from '../utils/imageUtils'
import { buildRoleNotifications } from '../utils/notifications'
import { buildPhoneLinks } from '../utils/phoneUtils'
import {
  fetchOneShotLiveLocation,
  reverseLookupEnglish,
  startLiveLocationWatch,
} from '../utils/liveLocation'
import './Dashboard.css'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8082'

function ContactActionButtons({ phone, onOpenChat, unreadCount = 0 }) {
  const links = buildPhoneLinks(phone)
  if (!links && !onOpenChat) return null
  return (
    <div className="contact-actions-row">
      {links && (
        <>
          <a href={links.telHref} className="contact-action-btn call">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
            </svg>
            <span>Call {links.display}</span>
          </a>
          <a
            href={links.waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="contact-action-btn whatsapp"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38c1.45.79 3.08 1.21 4.79 1.21 5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2zm5.79 14.07c-.24.68-1.41 1.3-1.95 1.38-.5.08-1.13.11-1.82-.11-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.79-4.17-4.94-4.36-.14-.19-1.18-1.57-1.18-3 0-1.43.75-2.13 1.02-2.42.27-.29.58-.36.77-.36.19 0 .39 0 .56.01.18.01.42-.07.66.5.24.58.82 2.01.89 2.16.07.15.12.32.02.51-.1.19-.15.31-.29.48-.15.17-.31.38-.44.51-.15.15-.3.31-.13.6.17.29.75 1.24 1.61 2.01 1.11.99 2.04 1.3 2.33 1.44.29.15.46.12.63-.07.17-.19.73-.85.92-1.14.19-.29.39-.24.65-.14.27.1 1.69.8 1.98.94.29.15.48.22.55.34.07.12.07.7-.17 1.38z" />
            </svg>
            <span>WhatsApp</span>
          </a>
        </>
      )}
      {onOpenChat && (
        <button type="button" className="contact-action-btn chat" onClick={onOpenChat}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
          <span>Message</span>
          {unreadCount > 0 && <span className="contact-msg-badge">{unreadCount}</span>}
        </button>
      )}
    </div>
  )
}

function JobWorkflowStepper({ status }) {
  if (status === 'DECLINED') {
    return (
      <div className="job-workflow-bar declined" aria-label="Job workflow declined">
        <span className="wf-step done">
          <span className="wf-dot">✓</span> Requested
        </span>
        <span className="wf-line" />
        <span className="wf-step declined">
          <span className="wf-dot">&times;</span> Declined
        </span>
      </div>
    )
  }

  const isOngoing = status === 'ACCEPTED'
  const isDone = status === 'COMPLETED'

  return (
    <div className="job-workflow-bar" aria-label={`Workflow status: ${status}`}>
      <span className="wf-step done">
        <span className="wf-dot">✓</span> Requested
      </span>
      <span className={`wf-line ${isOngoing || isDone ? 'filled' : ''}`} />
      <span className={`wf-step ${isDone ? 'done' : isOngoing ? 'active' : 'pending'}`}>
        <span className="wf-dot">{isDone ? '✓' : '2'}</span> Ongoing Work
      </span>
      <span className={`wf-line ${isDone ? 'filled' : ''}`} />
      <span className={`wf-step ${isDone ? 'done' : 'pending'}`}>
        <span className="wf-dot">{isDone ? '✓' : '3'}</span> Done
      </span>
    </div>
  )
}

function playRingChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return
    const ctx = new AudioCtx()
    const playTone = (freq, startOffset, duration) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(freq, ctx.currentTime + startOffset)
      gain.gain.setValueAtTime(0.08, ctx.currentTime + startOffset)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + startOffset + duration)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(ctx.currentTime + startOffset)
      osc.stop(ctx.currentTime + startOffset + duration)
    }
    playTone(880, 0, 0.22)
    playTone(1174.66, 0.24, 0.3)
    setTimeout(() => ctx.close().catch(() => { }), 800)
  } catch {
    // Browser autoplay guard may block sound prior to user gesture
  }
}

const NAV_ITEMS = [
  { id: 'HOME', label: 'HOME' },
  { id: 'ACTIVITY', label: 'ACTIVITY' },
  { id: 'MESSAGES', label: 'MESSAGES' },
  { id: 'NOTIFICATIONS', label: 'NOTIFICATIONS' },
  { id: 'ACCOUNT', label: 'ACCOUNT' },
  { id: 'FAQ', label: 'FAQ' },
]

function NavIcon({ id }) {
  switch (id) {
    case 'HOME':
      return (
        <svg viewBox="0 0 24 24" fill="none">
          <path
            d="M4.5 10.6 12 4.3l7.5 6.3v7.9a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2v-7.9Z"
            fill="currentColor"
            fillOpacity="0.2"
          />
          <path
            d="M3.5 10.5 12 3.5l8.5 7M6 9.5v9a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-9"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect x="10" y="14" width="4" height="6.5" rx="1.2" fill="currentColor" />
        </svg>
      )
    case 'ACTIVITY':
      return (
        <svg viewBox="0 0 24 24" fill="none">
          <circle cx="12.5" cy="12" r="8.5" fill="currentColor" fillOpacity="0.2" />
          <path
            d="M4.6 9.2A8.5 8.5 0 1 1 4.2 14"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M3.5 5.2v4h4"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M12.5 8.2v4.1l2.8 1.7"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )
    case 'MESSAGES':
      return (
        <svg viewBox="0 0 24 24" fill="none">
          <path
            d="M4.5 6.5A2.5 2.5 0 0 1 7 4h10a2.5 2.5 0 0 1 2.5 2.5v7A2.5 2.5 0 0 1 17 16H9.2L5 19.6V6.5Z"
            fill="currentColor"
            fillOpacity="0.2"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M8.5 9.2h7M8.5 12.2h4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      )
    case 'NOTIFICATIONS':
      return (
        <svg viewBox="0 0 24 24" fill="none">
          <path
            d="M6.2 10.2a5.8 5.8 0 0 1 11.6 0c0 3.7 1.3 5.4 2.1 6.3.4.5.1 1.2-.6 1.2H4.7c-.7 0-1-.7-.6-1.2.8-.9 2.1-2.6 2.1-6.3Z"
            fill="currentColor"
            fillOpacity="0.22"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M9.6 20a2.6 2.6 0 0 0 4.8 0"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="12" cy="3.5" r="1.1" fill="currentColor" />
        </svg>
      )
    case 'ACCOUNT':
      return (
        <svg viewBox="0 0 24 24" fill="none">
          <circle
            cx="12"
            cy="8"
            r="3.8"
            fill="currentColor"
            fillOpacity="0.24"
            stroke="currentColor"
            strokeWidth="2"
          />
          <path
            d="M4.8 19.2c.8-3.1 3.7-5 7.2-5s6.4 1.9 7.2 5a1.3 1.3 0 0 1-1.3 1.6H6.1a1.3 1.3 0 0 1-1.3-1.6Z"
            fill="currentColor"
            fillOpacity="0.2"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )
    case 'FAQ':
      return (
        <svg viewBox="0 0 24 24" fill="none">
          <path
            d="M12 3.5a8.5 8.5 0 0 1 8.5 8.5c0 4.7-3.8 8.5-8.5 8.5-1.5 0-2.9-.4-4.1-1.1l-3.4.9.9-3.4A8.46 8.46 0 0 1 3.5 12 8.5 8.5 0 0 1 12 3.5Z"
            fill="currentColor"
            fillOpacity="0.2"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M9.7 9.4a2.5 2.5 0 0 1 4.7 1c0 1.6-2.4 2.1-2.4 3.5"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="12" cy="17" r="1.05" fill="currentColor" />
        </svg>
      )
    default:
      return null
  }
}

function getSriLankaTimeInfo(now) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Colombo',
    hour: 'numeric',
    hour12: false,
  }).formatToParts(now)
  const hourPart = parts.find((p) => p.type === 'hour')?.value ?? '12'
  const hour = Number.parseInt(hourPart, 10) % 24

  let greeting = 'Good night'
  if (hour >= 5 && hour < 12) {
    greeting = 'Good morning'
  } else if (hour >= 12 && hour < 17) {
    greeting = 'Good afternoon'
  } else if (hour >= 17 && hour < 21) {
    greeting = 'Good evening'
  }

  const timeText = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Colombo',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(now)

  const dateText = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Colombo',
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(now)

  return { greeting, timeText, dateText }
}

function GreetingVisual() {
  return (
    <div className="dash-greeting-visual" aria-hidden="true">
      <img src={welcomeTechImg} alt="FixLanka technician" />
    </div>
  )
}

function PartnerIllustration() {
  return (
    <div className="dash-partner-visual" aria-hidden="true">
      <img src={techniciansImg} alt="FixLanka technicians" />
    </div>
  )
}

function Dashboard({ user, onLogout, onUserUpdate }) {
  const [activeTab, setActiveTab] = useState('HOME')
  const [searchQuery, setSearchQuery] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const [selectedService, setSelectedService] = useState(null)
  const [activeServicePage, setActiveServicePage] = useState(0)
  const servicesCarouselRef = useRef(null)
  const [now, setNow] = useState(() => new Date())
  const [myApplication, setMyApplication] = useState(null)
  const [workItems, setWorkItems] = useState([])
  const [acceptedJobs, setAcceptedJobs] = useState([])
  const [availableJobs, setAvailableJobs] = useState([])
  const [myRequests, setMyRequests] = useState([])
  const [techPhonesByName, setTechPhonesByName] = useState({})
  const [showAddWorkForm, setShowAddWorkForm] = useState(false)
  const [custLiveCoords, setCustLiveCoords] = useState(null)
  const [custLivePlace, setCustLivePlace] = useState('')
  const [custLiveDistrict, setCustLiveDistrict] = useState('')
  const [custGpsStatus, setCustGpsStatus] = useState(() =>
    typeof navigator !== 'undefined' && navigator.geolocation ? 'locating' : 'unsupported'
  )
  const [ringMuted, setRingMuted] = useState(false)
  const [jobActionError, setJobActionError] = useState('')
  const [completingJob, setCompletingJob] = useState(null)
  const [completionPhoto, setCompletionPhoto] = useState('')
  const [completionError, setCompletionError] = useState('')
  const [completingBusy, setCompletingBusy] = useState(false)
  const [cameraOpen, setCameraOpen] = useState(false)
  const [selectedChatJobId, setSelectedChatJobId] = useState(null)
  const [chatSummariesByJobId, setChatSummariesByJobId] = useState({})
  const [serviceCategories, setServiceCategories] = useState(SERVICES)
  const [myReviewsByJobId, setMyReviewsByJobId] = useState({})
  const [reviewingJob, setReviewingJob] = useState(null)
  const [selectedActivityJob, setSelectedActivityJob] = useState(null)
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewComment, setReviewComment] = useState('')
  const [reviewError, setReviewError] = useState('')
  const [reviewSaving, setReviewSaving] = useState(false)
  const [techRatingSummary, setTechRatingSummary] = useState({ averageRating: 0, reviewCount: 0 })
  const [myDisputes, setMyDisputes] = useState([])
  const [broadcastNotifs, setBroadcastNotifs] = useState([])
  const cameraVideoRef = useRef(null)
  const cameraStreamRef = useRef(null)
  const [loginTimeIso] = useState(() => {
    try {
      const key = `fixlanka_login_at_${user.id}`
      const existing = sessionStorage.getItem(key)
      if (existing) return existing
      const nowIso = new Date().toISOString()
      sessionStorage.setItem(key, nowIso)
      return nowIso
    } catch {
      return new Date().toISOString()
    }
  })
  const [readNotifIds, setReadNotifIds] = useState(() => {
    try {
      const raw = localStorage.getItem(`fixlanka_notif_read_${user.id}`)
      const parsed = raw ? JSON.parse(raw) : []
      return Array.isArray(parsed) ? parsed : []
    } catch {
      return []
    }
  })

  const isVerifiedTech = user.role === 'TECHNICIAN'
  const ongoingJobs = acceptedJobs.filter((j) => j.status === 'ACCEPTED')
  const completedFixLankaJobs = acceptedJobs.filter((j) => j.status === 'COMPLETED')
  const isAtOngoingLimit = ongoingJobs.length >= 3

  const roleNotifications = useMemo(
    () =>
      buildRoleNotifications({
        user,
        isVerifiedTech,
        loginTimeIso,
        myApplication,
        availableJobs,
        acceptedJobs,
        myRequests,
        myDisputes,
        broadcastNotifs,
      }),
    [user, isVerifiedTech, loginTimeIso, myApplication, availableJobs, acceptedJobs, myRequests, myDisputes, broadcastNotifs]
  )

  const unreadNotifCount = useMemo(() => {
    const readSet = new Set(readNotifIds)
    return roleNotifications.filter((n) => !readSet.has(n.id)).length
  }, [roleNotifications, readNotifIds])

  const unreadMessagesTotal = useMemo(
    () =>
      Object.values(chatSummariesByJobId).reduce(
        (sum, item) => sum + (Number(item?.unreadCount) || 0),
        0
      ),
    [chatSummariesByJobId]
  )

  // Poll real-time chat summaries & unread message counts every 3s
  useEffect(() => {
    const token = getAuthToken()
    if (!token) return

    let active = true
    const loadChatSummaries = () => {
      fetch(`${API_BASE_URL}/api/jobs/messages/summary`, {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((rows) => {
          if (!active || !Array.isArray(rows)) return
          const map = {}
          rows.forEach((row) => {
            map[row.jobId] = row
          })
          setChatSummariesByJobId(map)
        })
        .catch(() => {})
    }

    loadChatSummaries()
    const timer = setInterval(loadChatSummaries, 3000)
    return () => {
      active = false
      clearInterval(timer)
    }
  }, [user.id])

  const handleChatSeen = useCallback((jobId, latestSentMsg) => {
    const sentPreviewMeta = latestSentMsg
      ? {
          lastMessage:
            latestSentMsg.content ||
            (latestSentMsg.attachmentType?.startsWith('image/')
              ? 'Photo attachment'
              : `File: ${latestSentMsg.attachmentName || 'Attachment'}`),
          lastSenderName: latestSentMsg.senderName,
          lastMessageAt: latestSentMsg.createdAt,
        }
      : null
    setChatSummariesByJobId((prev) => {
      const existing = prev[jobId] || { jobId }
      const targetPartnerId = existing.partnerId
      const next = { ...prev }
      Object.keys(next).forEach((idKey) => {
        const entry = next[idKey]
        if (
          Number(idKey) === Number(jobId) ||
          (targetPartnerId && entry?.partnerId === targetPartnerId)
        ) {
          next[idKey] = {
            ...entry,
            unreadCount: 0,
            ...(Number(idKey) === Number(jobId) && sentPreviewMeta ? sentPreviewMeta : {}),
          }
        }
      })
      if (!next[jobId]) {
        next[jobId] = {
          ...existing,
          unreadCount: 0,
          ...(sentPreviewMeta || {}),
        }
      }
      return next
    })
  }, [])

  const openJobChatPage = useCallback((jobId) => {
    setSelectedChatJobId(jobId)
    setActiveTab('MESSAGES')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const persistReadIds = useCallback(
    (nextIds) => {
      setReadNotifIds(nextIds)
      try {
        localStorage.setItem(`fixlanka_notif_read_${user.id}`, JSON.stringify(nextIds))
      } catch {
        // Ignore storage quota issues
      }
    },
    [user.id]
  )

  const handleMarkNotifRead = useCallback(
    (id) => {
      if (!id || readNotifIds.includes(id)) return
      persistReadIds([...readNotifIds, id])
    },
    [readNotifIds, persistReadIds]
  )

  const handleMarkAllNotifsRead = useCallback(() => {
    const merged = Array.from(new Set([...readNotifIds, ...roleNotifications.map((n) => n.id)]))
    persistReadIds(merged)
  }, [readNotifIds, roleNotifications, persistReadIds])

  const applyCustomerLocation = useCallback((lat, lng, accuracy) => {
    const roundedAcc = Math.round(accuracy || 0)
    setCustLiveCoords((prev) => {
      if (prev && prev.accuracy > 0 && roundedAcc > prev.accuracy * 2 && roundedAcc > 1000) {
        return prev
      }
      return { lat, lng, accuracy: roundedAcc }
    })
    setCustGpsStatus('live')
    reverseLookupEnglish(lat, lng).then((info) => {
      if (!info) return
      if (info.area) setCustLivePlace(info.area)
      if (info.district) setCustLiveDistrict(info.district)
    })
  }, [])

  const retryCustomerGps = useCallback(() => {
    fetchOneShotLiveLocation({
      onLocation: applyCustomerLocation,
      onStatus: setCustGpsStatus,
    })
  }, [applyCustomerLocation])

  // Always monitor live location for customers using exact shared geolocation strategy
  useEffect(() => {
    return startLiveLocationWatch({
      onLocation: applyCustomerLocation,
      onStatus: setCustGpsStatus,
    })
  }, [applyCustomerLocation])

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 10000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    const token = getAuthToken()
    if (!token) return

    let active = true
    if (isVerifiedTech) {
      Promise.all([
        fetch(`${API_BASE_URL}/api/technician/my-application`, {
          headers: { Authorization: `Bearer ${token}` },
        }).then((res) => (res.status === 200 ? res.json() : null)),
        fetch(`${API_BASE_URL}/api/technician/work-history`, {
          headers: { Authorization: `Bearer ${token}` },
        }).then((res) => (res.ok ? res.json() : [])),
        fetch(`${API_BASE_URL}/api/jobs/my-accepted`, {
          headers: { Authorization: `Bearer ${token}` },
        }).then((res) => (res.ok ? res.json() : [])),
        fetch(`${API_BASE_URL}/api/jobs/available`, {
          headers: { Authorization: `Bearer ${token}` },
        }).then((res) => (res.ok ? res.json() : [])),
        fetch(`${API_BASE_URL}/api/jobs/my-rating-summary`, {
          headers: { Authorization: `Bearer ${token}` },
        }).then((res) => (res.ok ? res.json() : null)),
      ])
        .then(([appData, historyData, acceptedData, availableData, ratingSummary]) => {
          if (!active) return
          if (appData) setMyApplication(appData)
          if (Array.isArray(historyData)) setWorkItems(historyData)
          if (Array.isArray(acceptedData)) setAcceptedJobs(acceptedData)
          if (Array.isArray(availableData)) setAvailableJobs(availableData)
          if (ratingSummary && typeof ratingSummary.reviewCount === 'number') {
            setTechRatingSummary({
              averageRating: Number(ratingSummary.averageRating) || 0,
              reviewCount: ratingSummary.reviewCount,
            })
          }
        })
        .catch(() => { })
    }

    // Both Customers and Verified Technicians can book services and review completed jobs
    Promise.all([
      fetch(`${API_BASE_URL}/api/jobs/my-requests`, {
        headers: { Authorization: `Bearer ${token}` },
      }).then((res) => (res.ok ? res.json() : [])),
      fetch(`${API_BASE_URL}/api/technician/directory`, {
        headers: { Authorization: `Bearer ${token}` },
      }).then((res) => (res.ok ? res.json() : [])),
      fetch(`${API_BASE_URL}/api/jobs/my-reviews`, {
        headers: { Authorization: `Bearer ${token}` },
      }).then((res) => (res.ok ? res.json() : [])),
    ])
      .then(([rows, dirRows, reviewRows]) => {
        if (!active) return
        if (Array.isArray(rows)) setMyRequests(rows)
        if (Array.isArray(dirRows)) {
          const map = {}
          dirRows.forEach((t) => {
            if (t.fullName && t.mobileNumber) {
              map[t.fullName.trim().toLowerCase()] = t.mobileNumber
            }
          })
          setTechPhonesByName(map)
        }
        if (Array.isArray(reviewRows)) {
          const revMap = {}
          reviewRows.forEach((rv) => {
            revMap[rv.jobId] = rv
          })
          setMyReviewsByJobId(revMap)
        }
      })
      .catch(() => { })

    return () => {
      active = false
    }
  }, [isVerifiedTech])

  useEffect(() => {
    const token = getAuthToken()
    if (!token) return
    let active = true
    const loadDisputesAndBroadcasts = () => {
      fetch(`${API_BASE_URL}/api/disputes/my`, {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((rows) => {
          if (active && Array.isArray(rows)) setMyDisputes(rows)
        })
        .catch(() => {})
      fetch(`${API_BASE_URL}/api/notifications/broadcasts`, {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((rows) => {
          if (active && Array.isArray(rows)) setBroadcastNotifs(rows)
        })
        .catch(() => {})
    }
    loadDisputesAndBroadcasts()
    const timer = setInterval(loadDisputesAndBroadcasts, 6000)
    return () => {
      active = false
      clearInterval(timer)
    }
  }, [])

  // Poll incoming customer requests every 4s for verified technicians
  useEffect(() => {
    if (!isVerifiedTech) return
    const token = getAuthToken()
    if (!token) return

    const pollAvailable = () => {
      fetch(`${API_BASE_URL}/api/jobs/available`, {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((rows) => {
          if (Array.isArray(rows)) setAvailableJobs(rows)
        })
        .catch(() => { })
    }

    const timer = setInterval(pollAvailable, 4000)
    return () => clearInterval(timer)
  }, [isVerifiedTech])

  const prevRequestStatusRef = useRef({})
  useEffect(() => {
    const map = {}
    myRequests.forEach((r) => {
      map[r.id] = r.status
    })
    prevRequestStatusRef.current = map
  }, [myRequests])

  const hasActiveCustomerReq = myRequests.some(
    (r) => r.status === 'OPEN' || r.status === 'ACCEPTED'
  )

  // Poll user's own booked requests every 3s for accepted & completed updates (works for technicians too)
  useEffect(() => {
    if (!hasActiveCustomerReq) return
    const token = getAuthToken()
    if (!token) return

    let active = true
    const pollCustomerRequests = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/jobs/my-requests`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        if (!res.ok || !active) return
        const rows = await res.json()
        if (!Array.isArray(rows) || !active) return

        const justAccepted = rows.some(
          (r) => r.status === 'ACCEPTED' && prevRequestStatusRef.current[r.id] === 'OPEN'
        )
        setMyRequests(rows)
        if (justAccepted) {
          setSelectedService(null)
          setActiveTab('ACTIVITY')
          window.scrollTo({ top: 0, behavior: 'smooth' })
        }
      } catch {
        // Ignore transient poll errors
      }
    }

    const timer = setInterval(pollCustomerRequests, 3000)
    return () => {
      active = false
      clearInterval(timer)
    }
  }, [hasActiveCustomerReq])

  const incomingRingJob = isVerifiedTech
    ? availableJobs.find((j) => j.targetTechnicianId === user.id)
    : null

  useEffect(() => {
    if (!incomingRingJob || ringMuted) return
    playRingChime()
    const ringInterval = setInterval(playRingChime, 2600)
    return () => clearInterval(ringInterval)
  }, [incomingRingJob, ringMuted])

  const handleAcceptJob = async (jobId) => {
    const token = getAuthToken()
    if (!token) return
    setJobActionError('')
    const res = await fetch(`${API_BASE_URL}/api/jobs/${jobId}/accept`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    })
    const data = await res.json().catch(() => ({}))
    if (res.ok) {
      setAcceptedJobs((prev) => [data, ...prev])
      setAvailableJobs((prev) => prev.filter((j) => j.id !== jobId))
      setActiveTab('ACTIVITY')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } else {
      setJobActionError(
        data.message || 'Maximum 3 ongoing jobs allowed. Complete 1 ongoing job first.'
      )
      setActiveTab('ACTIVITY')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const handleDeclineJob = async (jobId) => {
    const token = getAuthToken()
    if (!token) return
    const res = await fetch(`${API_BASE_URL}/api/jobs/${jobId}/decline`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    })
    if (res.ok) {
      setAvailableJobs((prev) => prev.filter((j) => j.id !== jobId))
    }
  }

  const stopCameraStream = useCallback(() => {
    if (cameraStreamRef.current) {
      cameraStreamRef.current.getTracks().forEach((track) => track.stop())
      cameraStreamRef.current = null
    }
    setCameraOpen(false)
  }, [])

  useEffect(() => {
    if (!cameraOpen || !cameraVideoRef.current || !cameraStreamRef.current) return
    const videoEl = cameraVideoRef.current
    videoEl.srcObject = cameraStreamRef.current
    videoEl.play().catch(() => { })
  }, [cameraOpen])

  useEffect(() => () => stopCameraStream(), [stopCameraStream])

  const closeCompleteModal = () => {
    if (completingBusy) return
    stopCameraStream()
    setCompletingJob(null)
    setCompletionPhoto('')
    setCompletionError('')
  }

  const openCompleteModal = (job) => {
    stopCameraStream()
    setCompletingJob(job)
    setCompletionPhoto('')
    setCompletionError('')
  }

  const handleOpenCamera = async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setCompletionError('Live camera is unavailable in this browser. Use Upload Photo instead.')
      return
    }
    stopCameraStream()
    setCompletionError('')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      })
      cameraStreamRef.current = stream
      setCompletionPhoto('')
      setCameraOpen(true)
    } catch {
      setCompletionError(
        'Camera permission denied or no camera found. Please allow camera access or use Upload Photo.'
      )
    }
  }

  const handleCaptureCameraPhoto = () => {
    const shot = captureVideoFrameDataUrl(cameraVideoRef.current, 720)
    if (!shot) {
      setCompletionError('Camera preview is still loading. Please try again.')
      return
    }
    setCompletionPhoto(shot)
    setCompletionError('')
    stopCameraStream()
  }

  const handleCompletionFileChange = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setCompletionError('Please choose an image file (JPG, PNG, or WEBP).')
      return
    }
    try {
      const compressed = await compressWorkPhoto(file, 720)
      setCompletionPhoto(compressed)
      setCompletionError('')
    } catch {
      setCompletionError('Could not read the selected image. Try another photo.')
    }
  }

  const handleConfirmCompleteJob = async () => {
    if (!completingJob) return
    if (!completionPhoto) {
      setCompletionError('Please upload a completed work photo before marking this job done.')
      return
    }
    const token = getAuthToken()
    if (!token) return
    setCompletingBusy(true)
    setCompletionError('')
    try {
      const res = await fetch(`${API_BASE_URL}/api/jobs/${completingJob.id}/complete`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ workPhoto: completionPhoto }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setCompletionError(data.message || 'Could not mark job as completed.')
        return
      }
      setAcceptedJobs((prev) => prev.map((j) => (j.id === completingJob.id ? data : j)))
      stopCameraStream()
      setCompletingJob(null)
      setCompletionPhoto('')
    } catch {
      setCompletionError('Network error while completing job.')
    } finally {
      setCompletingBusy(false)
    }
  }

  useEffect(() => {
    const loadActiveCategories = () => {
      fetch(`${API_BASE_URL}/api/categories`)
        .then((res) => (res.ok ? res.json() : null))
        .then((rows) => {
          if (Array.isArray(rows)) {
            setServiceCategories(normalizeBackendCategories(rows))
          }
        })
        .catch(() => {})
    }
    loadActiveCategories()

    const syncUserRole = () => {
      loadActiveCategories()
      const token = getAuthToken()
      if (!token || !onUserUpdate) return
      fetch(`${API_BASE_URL}/api/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((latest) => {
          if (latest) onUserUpdate(latest)
        })
        .catch(() => { })
    }
    window.addEventListener('focus', syncUserRole)
    return () => window.removeEventListener('focus', syncUserRole)
  }, [onUserUpdate])

  const openReviewModal = (job) => {
    setReviewingJob(job)
    setReviewRating(5)
    setReviewComment('')
    setReviewError('')
  }

  const closeReviewModal = () => {
    if (reviewSaving) return
    setReviewingJob(null)
    setReviewError('')
  }

  const handleSubmitReview = async () => {
    if (!reviewingJob || reviewSaving) return
    const token = getAuthToken()
    if (!token) return
    setReviewSaving(true)
    setReviewError('')
    try {
      const res = await fetch(`${API_BASE_URL}/api/jobs/${reviewingJob.id}/review`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          rating: reviewRating,
          comment: reviewComment.trim(),
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setReviewError(data.message || 'Could not submit review.')
        return
      }
      setMyReviewsByJobId((prev) => ({ ...prev, [data.jobId]: data }))
      setReviewingJob(null)
      setReviewComment('')
    } catch {
      setReviewError('Network error while submitting review.')
    } finally {
      setReviewSaving(false)
    }
  }

  const { greeting, timeText, dateText } = getSriLankaTimeInfo(now)
  const firstName = user.fullName?.trim().split(/\s+/)[0] || 'there'

  const allChatJobs = useMemo(() => {
    const byId = new Map()
    acceptedJobs.forEach((j) => byId.set(j.id, j))
    myRequests.forEach((r) => byId.set(r.id, r))
    return Array.from(byId.values())
  }, [acceptedJobs, myRequests])

  const resolveTechnicianPhone = (req) =>
    req.technicianPhone ||
    (req.technicianName
      ? techPhonesByName[req.technicianName.trim().toLowerCase()]
      : '') ||
    (req.targetTechnicianName
      ? techPhonesByName[req.targetTechnicianName.trim().toLowerCase()]
      : '') ||
    ''

  const openActivityPopup = (job, kind) => {
    setSelectedActivityJob({ jobId: job.id, kind })
  }

  const activePopupData = useMemo(() => {
    if (!selectedActivityJob) return null
    const { jobId, kind } = selectedActivityJob
    if (kind === 'BOOKED') {
      const req = myRequests.find((r) => r.id === jobId)
      if (!req) return null
      const phone =
        req.technicianPhone ||
        (req.technicianName
          ? techPhonesByName[req.technicianName.trim().toLowerCase()]
          : '') ||
        (req.targetTechnicianName
          ? techPhonesByName[req.targetTechnicianName.trim().toLowerCase()]
          : '') ||
        ''
      return {
        kind,
        job: req,
        phone,
        personLabel: 'Technician',
        personName: req.technicianName || req.targetTechnicianName || '',
      }
    }
    const job = acceptedJobs.find((j) => j.id === jobId)
    if (!job) return null
    return {
      kind,
      job,
      phone: job.customerPhone || '',
      personLabel: 'Customer',
      personName: job.customerName || '',
    }
  }, [selectedActivityJob, myRequests, acceptedJobs, techPhonesByName])

  const filteredServices = serviceCategories.filter((s) =>
    s.name.toLowerCase().includes(searchQuery.trim().toLowerCase())
  )

  const servicePages = useMemo(() => {
    const pages = []
    for (let i = 0; i < filteredServices.length; i += 6) {
      pages.push(filteredServices.slice(i, i + 6))
    }
    return pages
  }, [filteredServices])

  const safeServicePage = Math.min(activeServicePage, Math.max(servicePages.length - 1, 0))

  const handleServicesScroll = (e) => {
    const el = e.currentTarget
    if (!el.clientWidth) return
    const nextPage = Math.round(el.scrollLeft / el.clientWidth)
    if (nextPage !== activeServicePage) {
      setActiveServicePage(nextPage)
    }
  }

  const scrollToServicePage = (pageIdx) => {
    const el = servicesCarouselRef.current
    if (!el) return
    el.scrollTo({ left: pageIdx * el.clientWidth, behavior: 'smooth' })
    setActiveServicePage(pageIdx)
  }

  return (
    <div className="dash-shell">
      {/* Left Pill Sidebar with Concave Active Cutout */}
      <aside className="dash-sidebar" aria-label="Dashboard navigation">
        <div className="dash-brand">
          <div className="dash-brand-circle">
            <img src={logoNavy} alt="FixLanka" />
          </div>
          <span className="dash-brand-label">FIXLANKA</span>
        </div>

        <nav className="dash-nav">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id
            return (
              <button
                key={item.id}
                type="button"
                className={`dash-nav-item ${isActive ? 'active' : ''}`}
                onClick={() => {
                  if (item.id === 'MESSAGES') {
                    setSelectedChatJobId(null)
                  }
                  setActiveTab(item.id)
                  setMenuOpen(false)
                }}
                title={item.label}
                aria-label={item.label}
                aria-current={isActive ? 'page' : undefined}
              >
                <span className="dash-nav-icon">
                  <NavIcon id={item.id} />
                  {item.id === 'NOTIFICATIONS' && unreadNotifCount > 0 && (
                    <span className="dash-nav-badge">{unreadNotifCount > 9 ? '9+' : unreadNotifCount}</span>
                  )}
                  {item.id === 'MESSAGES' && unreadMessagesTotal > 0 && (
                    <span className="dash-nav-badge">{unreadMessagesTotal > 9 ? '9+' : unreadMessagesTotal}</span>
                  )}
                </span>
                <span className="dash-nav-tooltip">{item.label}</span>
              </button>
            )
          })}
        </nav>

        <button
          type="button"
          className="dash-logout-btn"
          onClick={onLogout}
          title="LOG OUT"
          aria-label="LOG OUT"
        >
          <span className="dash-nav-icon">
            <svg viewBox="0 0 24 24" fill="none">
              <rect x="3.5" y="4" width="9.5" height="16" rx="2.5" fill="currentColor" fillOpacity="0.2" />
              <path
                d="M12.5 4H6a2.5 2.5 0 0 0-2.5 2.5v11A2.5 2.5 0 0 0 6 20h6.5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <path
                d="m16.5 16 4-4-4-4M20.5 12H10"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span className="dash-nav-tooltip">LOG OUT</span>
        </button>
      </aside>

      {/* Main Content Area */}
      <div className="dash-main">
        {/* Top Bar matching reference: pill search + bell + avatar + name */}
        <header className="dash-topbar">
          <div className="dash-search-wrap">
            <svg
              className="dash-search-icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="search"
              placeholder="Search services ..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setActiveServicePage(0)
                if (servicesCarouselRef.current) {
                  servicesCarouselRef.current.scrollLeft = 0
                }
                if (activeTab !== 'HOME') setActiveTab('HOME')
              }}
              aria-label="Search services"
            />
          </div>

          <div className="dash-topbar-right">
            <button
              type="button"
              className={`dash-bell-btn ${activeTab === 'NOTIFICATIONS' ? 'active' : ''}`}
              onClick={() => setActiveTab('NOTIFICATIONS')}
              aria-label="Notifications"
              title="Notifications"
            >
              <NavIcon id="NOTIFICATIONS" />
              {unreadNotifCount > 0 && (
                <span className="dash-bell-count">{unreadNotifCount > 9 ? '9+' : unreadNotifCount}</span>
              )}
            </button>

            <div className="dash-user-menu">
              <button
                type="button"
                className="dash-user-trigger"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-expanded={menuOpen}
              >
                {user.avatarUrl ? (
                  <img className="dash-avatar" src={user.avatarUrl} alt={user.fullName} />
                ) : (
                  <div className="dash-avatar">
                    {user.fullName?.charAt(0)?.toUpperCase() || 'U'}
                  </div>
                )}
                <span className="dash-user-meta">
                  <span className="dash-user-name">
                    {user.fullName}
                    {user.role === 'TECHNICIAN' && <VerifiedBadge size={16} />}
                  </span>
                  {user.role === 'TECHNICIAN' && (
                    <span className="dash-user-rating" aria-label="Average customer rating">
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" className="dash-user-star-svg" aria-hidden="true">
                        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 21 12 17.77 5.82 21 7 14.14 2 9.27l6.91-1.01L12 2z" />
                      </svg>
                      <span className="dash-user-stars">
                        {techRatingSummary.reviewCount > 0
                          ? techRatingSummary.averageRating.toFixed(1)
                          : 'New'}
                      </span>
                      <span className="dash-user-rating-sep">&bull;</span>
                      <span className="dash-user-review-count">
                        {techRatingSummary.reviewCount}{' '}
                        {techRatingSummary.reviewCount === 1 ? 'review' : 'reviews'}
                      </span>
                    </span>
                  )}
                </span>
                <svg
                  className={`dash-chevron ${menuOpen ? 'open' : ''}`}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>

              {menuOpen && (
                <div className="dash-dropdown">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('ACCOUNT')
                      setMenuOpen(false)
                    }}
                  >
                    Account
                  </button>
                  <button type="button" className="danger" onClick={onLogout}>
                    Log Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Active Tab View */}
        <main className="dash-content">
          {incomingRingJob && (
            <div className="tech-ringing-banner" role="alert">
              <div className="tech-ringing-left">
                <span className="tech-ringing-bell">🔔</span>
                <div>
                  <strong>
                    Incoming Request: {incomingRingJob.category} &bull;{' '}
                    {incomingRingJob.customerName}
                  </strong>
                  <span>
                    Location: {incomingRingJob.town ? `${incomingRingJob.town}, ` : ''}
                    {incomingRingJob.district}
                    {incomingRingJob.customerPhone ? ` • ${incomingRingJob.customerPhone}` : ''}
                  </span>
                </div>
              </div>
              <div className="tech-ringing-actions">
                <button
                  type="button"
                  className="tech-mini-accept-btn"
                  disabled={isAtOngoingLimit}
                  title={isAtOngoingLimit ? 'Complete 1 ongoing work before accepting another job' : ''}
                  onClick={() => handleAcceptJob(incomingRingJob.id)}
                >
                  {isAtOngoingLimit ? 'Limit 3/3' : 'Accept Job'}
                </button>
                <button
                  type="button"
                  className="tech-ring-decline-btn"
                  onClick={() => handleDeclineJob(incomingRingJob.id)}
                >
                  Decline
                </button>
                <button
                  type="button"
                  className="tech-pro-link-btn"
                  onClick={() => setRingMuted((m) => !m)}
                >
                  {ringMuted ? 'Unmute' : 'Mute'}
                </button>
              </div>
            </div>
          )}

          {activeTab === 'HOME' && (
            <section className="dash-section">
              <div className="dash-hero-row">
                <div className="dash-greeting-card">
                  <div className="dash-banner-copy">
                    <div className="dash-time-pill">
                      <span className="dash-time-dot" />
                      <span>{timeText}</span>
                      <span className="dash-time-sep">&bull;</span>
                      <span>{dateText}</span>
                    </div>
                    <h1>
                      {greeting}, {firstName}!
                      {isVerifiedTech && <VerifiedBadge size={22} />}
                    </h1>
                    <p>
                      {isVerifiedTech
                        ? 'Manage your completed repairs, showcase work photos, and track your coverage across Sri Lanka.'
                        : 'Search and book verified technicians across Sri Lanka to make your life easier.'}
                    </p>
                  </div>
                  <GreetingVisual />
                </div>

                {isVerifiedTech ? (
                  <TechnicianWorkHistoryCard
                    myApplication={myApplication}
                    acceptedJobs={acceptedJobs}
                    availableJobs={availableJobs}
                    onViewAllHistory={() => setActiveTab('ACTIVITY')}
                  />
                ) : (
                  <div className="dash-partner-card">
                    <div className="dash-banner-copy">
                      <h2>Become a Technician</h2>
                      <p>
                        Join FixLanka and connect with customers looking for your services.
                      </p>
                      <div className="dash-partner-actions">
                        <span className="dash-partner-badge">
                          <img className="dash-verified-icon" src={verifiedBadgeImg} alt="" />
                          Verified Pro
                        </span>
                        <button
                          type="button"
                          className="dash-partner-cta"
                          onClick={() => setActiveTab('BECOME_TECHNICIAN')}
                        >
                          Apply now &rarr;
                        </button>
                      </div>
                    </div>
                    <PartnerIllustration />
                  </div>
                )}
              </div>

              {isVerifiedTech && (
                <div id="tech-portfolio-section">
                  <TechnicianShowcaseSection
                    myApplication={myApplication}
                    acceptedJobs={acceptedJobs}
                    workItems={workItems}
                    serviceOptions={serviceCategories.map((s) => s.name)}
                    showAddForm={showAddWorkForm}
                    setShowAddForm={setShowAddWorkForm}
                    onWorkItemsChange={setWorkItems}
                  />
                </div>
              )}

              <div id="dash-services-panel" className="dash-categories-panel">
                <div className="dash-categories-head">
                  <h2>Services</h2>
                  <div className="dash-services-head-right">
                    <button type="button" className="cust-gps-pill" onClick={retryCustomerGps}>
                      <span className={`tech-live-beacon ${custGpsStatus === 'live' ? 'on' : ''}`} />
                      <span>
                        {custLiveCoords
                          ? custLivePlace
                            ? `Live: ${custLivePlace}`
                            : 'Live GPS Active'
                          : 'Detecting Live Location...'}
                      </span>
                    </button>
                  </div>
                </div>

                {filteredServices.length > 0 ? (
                  <>
                    <div
                      ref={servicesCarouselRef}
                      className="dash-categories-grid"
                      onScroll={handleServicesScroll}
                    >
                      {servicePages.map((page, pageIdx) => (
                        <div key={`svc-page-${pageIdx}`} className="dash-categories-page">
                          {page.map((service) => {
                            const isSelected = selectedService === service.name
                            return (
                              <button
                                key={service.id}
                                type="button"
                                className={`dash-cat-item ${isSelected ? 'selected' : ''}`}
                                onClick={() => {
                                  setSelectedService(service.name)
                                  setActiveTab('FIND_TECHNICIAN')
                                  window.scrollTo({ top: 0, behavior: 'smooth' })
                                }}
                              >
                                <div className="dash-cat-tile">
                                  {service.icon ? (
                                    <img src={service.icon} alt={service.name} />
                                  ) : (
                                    <span className="dash-cat-fallback">{service.name.charAt(0).toUpperCase()}</span>
                                  )}
                                </div>
                                <span className="dash-cat-label">{service.name}</span>
                              </button>
                            )
                          })}
                        </div>
                      ))}
                    </div>

                    {servicePages.length > 1 && (
                      <div className="dash-cat-dots" role="tablist" aria-label="Service category pages">
                        {servicePages.map((_, pageIdx) => (
                          <button
                            key={`svc-dot-${pageIdx}`}
                            type="button"
                            role="tab"
                            aria-selected={safeServicePage === pageIdx}
                            aria-label={`Show services page ${pageIdx + 1}`}
                            className={`dash-cat-dot ${safeServicePage === pageIdx ? 'active' : ''}`}
                            onClick={() => scrollToServicePage(pageIdx)}
                          />
                        ))}
                      </div>
                    )}
                  </>
                ) : (
                  <div className="dash-empty">
                    No services matched &ldquo;{searchQuery}&rdquo;.
                  </div>
                )}
              </div>

              <HomePromoBanners
                isVerifiedTech={isVerifiedTech}
                onBecomeTech={() => {
                  setActiveTab('BECOME_TECHNICIAN')
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                }}
                onViewActivity={() => {
                  setActiveTab('ACTIVITY')
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                }}
                onFindHelp={() => {
                  document
                    .getElementById('dash-services-panel')
                    ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                }}
              />

              <HomeAboutSection
                onBrowseServices={() => {
                  document
                    .getElementById('dash-services-panel')
                    ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                }}
                onOpenFaq={() => {
                  setActiveTab('FAQ')
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                }}
              />
            </section>
          )}

          {activeTab === 'ACTIVITY' && (
            <section className="dash-section">
              <h2 className="dash-page-title">
                {isVerifiedTech ? 'Ongoing Work & Customer Requests' : 'My Service Requests'}
              </h2>
              {isVerifiedTech ? (
                <>
                  {jobActionError && <div className="tech-form-error">{jobActionError}</div>}

                  <div className="dash-panel">
                    <div className="dash-categories-head">
                      <h2>Customer Requests ({availableJobs.length})</h2>
                      <span className={`tech-capacity-pill ${isAtOngoingLimit ? 'full' : ''}`}>
                        Ongoing Slots: {ongoingJobs.length}/3 Used
                      </span>
                    </div>
                    {isAtOngoingLimit && (
                      <div className="tech-limit-banner" role="alert">
                        Maximum <strong>3 ongoing works</strong> reached. Complete at least <strong>1</strong>{' '}
                        ongoing work below to unlock accepting the next request.
                      </div>
                    )}
                    {availableJobs.length === 0 ? (
                      <p className="dash-empty-text">No open customer requests right now.</p>
                    ) : (
                      <div className="tech-activity-history-list">
                        {availableJobs.map((job) => (
                          <div key={`open-${job.id}`} className="tech-activity-history-row">
                            <div className="tech-activity-body">
                              <div className="tech-activity-top">
                                <strong>{job.title}</strong>
                                <div className="tech-activity-actions">
                                  <button
                                    type="button"
                                    className="tech-mini-accept-btn"
                                    disabled={isAtOngoingLimit}
                                    onClick={() => handleAcceptJob(job.id)}
                                  >
                                    {isAtOngoingLimit ? 'Limit 3/3 Reached' : 'Accept Job'}
                                  </button>
                                  <button
                                    type="button"
                                    className="tech-ring-decline-btn"
                                    onClick={() => handleDeclineJob(job.id)}
                                  >
                                    Decline
                                  </button>
                                </div>
                              </div>
                              <div className="tech-activity-meta">
                                {job.category} &bull; {job.town ? `${job.town}, ` : ''}
                                {job.district} {job.budgetLkr ? `• ${job.budgetLkr}` : ''}
                              </div>
                              {job.description && (
                                <p className="tech-activity-notes">{job.description}</p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="dash-panel">
                    <div className="dash-categories-head">
                      <h2>Ongoing Work ({ongoingJobs.length}/3)</h2>
                      <span className="dash-card-pill amber">Active Capacity: {ongoingJobs.length} / 3</span>
                    </div>
                    {ongoingJobs.length === 0 ? (
                      <p className="dash-empty-text">
                        No ongoing work right now. Accept up to 3 customer requests above to start working.
                      </p>
                    ) : (
                      <div className="tech-activity-history-list">
                        {ongoingJobs.map((job) => {
                          const unreadCount = chatSummariesByJobId[job.id]?.unreadCount || 0
                          return (
                            <div
                              key={`ong-${job.id}`}
                              role="button"
                              tabIndex={0}
                              className="tech-activity-history-row ongoing clickable"
                              onClick={() => openActivityPopup(job, 'TECH_ONGOING')}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault()
                                  openActivityPopup(job, 'TECH_ONGOING')
                                }
                              }}
                            >
                              <div className="tech-activity-body">
                                <div className="tech-activity-top">
                                  <div className="tech-ongoing-title-wrap">
                                    <strong>{job.title}</strong>
                                    <span className="dash-card-pill amber">ONGOING</span>
                                    {unreadCount > 0 && (
                                      <span className="activity-unread-pill">
                                        {unreadCount > 9 ? '9+' : unreadCount} msg
                                      </span>
                                    )}
                                  </div>
                                  <button
                                    type="button"
                                    className="tech-complete-job-btn"
                                    onClick={(e) => {
                                      e.stopPropagation()
                                      openCompleteModal(job)
                                    }}
                                  >
                                    ✓ Complete Job
                                  </button>
                                </div>
                                <div className="tech-activity-meta">
                                  Customer: <strong>{job.customerName}</strong>
                                  {job.customerPhone ? ` • ${job.customerPhone}` : ''} &bull;{' '}
                                  {job.town ? `${job.town}, ` : ''}
                                  {job.district} {job.budgetLkr ? `• ${job.budgetLkr}` : ''}
                                </div>
                                {job.description && (
                                  <p className="tech-activity-notes">{job.description}</p>
                                )}
                                <JobWorkflowStepper status={job.status} />
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </div>

                  <div className="dash-panel">
                    <div className="dash-categories-head">
                      <h2>
                        Completed Work History ({completedFixLankaJobs.length + workItems.length})
                      </h2>
                    </div>
                    {completedFixLankaJobs.length === 0 && workItems.length === 0 ? (
                      <p className="dash-empty-text">
                        No completed work yet. Click &ldquo;Complete Job&rdquo; on an ongoing work above when finished.
                      </p>
                    ) : (
                      <div className="tech-activity-history-list">
                        {completedFixLankaJobs.map((job) => {
                          const unreadCount = chatSummariesByJobId[job.id]?.unreadCount || 0
                          return (
                            <div
                              key={`done-${job.id}`}
                              role="button"
                              tabIndex={0}
                              className="tech-activity-history-row clickable"
                              onClick={() => openActivityPopup(job, 'TECH_DONE')}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault()
                                  openActivityPopup(job, 'TECH_DONE')
                                }
                              }}
                            >
                              {job.workPhoto && (
                                <img
                                  className="tech-activity-thumb"
                                  src={job.workPhoto}
                                  alt={job.title}
                                />
                              )}
                              <div className="tech-activity-body">
                                <div className="tech-activity-top">
                                  <strong>{job.title}</strong>
                                  <div className="activity-pill-group">
                                    {unreadCount > 0 && (
                                      <span className="activity-unread-pill">
                                        {unreadCount > 9 ? '9+' : unreadCount} msg
                                      </span>
                                    )}
                                    <span className="dash-card-pill green">DONE ✓</span>
                                  </div>
                                </div>
                                <div className="tech-activity-meta">
                                  Customer: {job.customerName}
                                  {job.customerPhone ? ` (${job.customerPhone})` : ''} &bull;{' '}
                                  {job.town ? `${job.town}, ` : ''}
                                  {job.district} {job.budgetLkr ? `• ${job.budgetLkr}` : ''}
                                </div>
                                {job.description && (
                                  <p className="tech-activity-notes">{job.description}</p>
                                )}
                                <JobWorkflowStepper status={job.status} />
                              </div>
                            </div>
                          )
                        })}
                        {workItems.map((item) => (
                          <div key={`wk-${item.id}`} className="tech-activity-history-row">
                            {item.photoData && (
                              <img
                                className="tech-activity-thumb"
                                src={item.photoData}
                                alt={item.title}
                              />
                            )}
                            <div className="tech-activity-body">
                              <div className="tech-activity-top">
                                <strong>{item.title}</strong>
                                <span className="dash-card-pill green">{item.category}</span>
                              </div>
                              <div className="tech-activity-meta">
                                {item.town ? `${item.town}, ` : ''}
                                {item.district} &bull; Completed on {item.completedDate}
                              </div>
                              {item.notes && <p className="tech-activity-notes">{item.notes}</p>}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {myRequests.length > 0 && (
                    <div className="dash-panel">
                      <div className="dash-categories-head">
                        <h2>My Booked Service Requests ({myRequests.length})</h2>
                      </div>
                      <div className="tech-activity-history-list">
                        {myRequests.map((req) => {
                          const resolvedTechPhone = resolveTechnicianPhone(req)
                          const unreadCount = chatSummariesByJobId[req.id]?.unreadCount || 0
                          return (
                            <div
                              key={`own-${req.id}`}
                              role="button"
                              tabIndex={0}
                              className="tech-activity-history-row clickable"
                              onClick={() => openActivityPopup(req, 'BOOKED')}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault()
                                  openActivityPopup(req, 'BOOKED')
                                }
                              }}
                            >
                              {req.workPhoto && (
                                <img
                                  className="tech-activity-thumb"
                                  src={req.workPhoto}
                                  alt={`${req.title} completed work`}
                                />
                              )}
                              <div className="tech-activity-body">
                                <div className="tech-activity-top">
                                  <strong>{req.title}</strong>
                                  <div className="activity-pill-group">
                                    {unreadCount > 0 && (
                                      <span className="activity-unread-pill">
                                        {unreadCount > 9 ? '9+' : unreadCount} msg
                                      </span>
                                    )}
                                    <span
                                      className={`dash-card-pill ${req.status === 'COMPLETED'
                                        ? 'green'
                                        : req.status === 'ACCEPTED'
                                          ? 'amber'
                                          : req.status === 'DECLINED'
                                            ? 'red'
                                            : 'navy'
                                        }`}
                                    >
                                      {req.status}
                                    </span>
                                  </div>
                                </div>
                                <div className="tech-activity-meta">
                                  {req.category} &bull; {req.town ? `${req.town}, ` : ''}
                                  {req.district}
                                  {req.technicianName ? ` • Technician: ${req.technicianName}` : ''}
                                  {resolvedTechPhone ? ` • ${resolvedTechPhone}` : ''}
                                </div>
                                <JobWorkflowStepper status={req.status} />
                                {req.status === 'COMPLETED' && myReviewsByJobId[req.id] && (
                                  <div className="cust-review-summary">
                                    <div className="cust-review-summary-head">
                                      <span className="cust-review-stars" aria-label={`${myReviewsByJobId[req.id].rating} out of 5 stars`}>
                                        {'★'.repeat(myReviewsByJobId[req.id].rating)}
                                        {'☆'.repeat(5 - myReviewsByJobId[req.id].rating)}
                                      </span>
                                      <span className="dash-card-pill green">Reviewed</span>
                                    </div>
                                    {myReviewsByJobId[req.id].comment && (
                                      <p className="cust-review-comment">
                                        {myReviewsByJobId[req.id].comment}
                                      </p>
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="dash-panel">
                  {myRequests.length === 0 ? (
                    <p className="dash-empty-text">
                      No service requests yet. Click any service category on Home to request a
                      verified technician.
                    </p>
                  ) : (
                    <div className="tech-activity-history-list">
                      {myRequests.map((req) => {
                        const resolvedTechPhone = resolveTechnicianPhone(req)
                        const unreadCount = chatSummariesByJobId[req.id]?.unreadCount || 0
                        return (
                          <div
                            key={req.id}
                            role="button"
                            tabIndex={0}
                            className="tech-activity-history-row clickable"
                            onClick={() => openActivityPopup(req, 'BOOKED')}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault()
                                openActivityPopup(req, 'BOOKED')
                              }
                            }}
                          >
                            {req.workPhoto && (
                              <img
                                className="tech-activity-thumb"
                                src={req.workPhoto}
                                alt={`${req.title} completed work`}
                              />
                            )}
                            <div className="tech-activity-body">
                              <div className="tech-activity-top">
                                <strong>{req.title}</strong>
                                <div className="activity-pill-group">
                                  {unreadCount > 0 && (
                                    <span className="activity-unread-pill">
                                      {unreadCount > 9 ? '9+' : unreadCount} msg
                                    </span>
                                  )}
                                  <span
                                    className={`dash-card-pill ${req.status === 'COMPLETED'
                                      ? 'green'
                                      : req.status === 'ACCEPTED'
                                        ? 'amber'
                                        : req.status === 'DECLINED'
                                          ? 'red'
                                          : 'navy'
                                      }`}
                                  >
                                    {req.status}
                                  </span>
                                </div>
                              </div>
                              <div className="tech-activity-meta">
                                {req.category} &bull; {req.town ? `${req.town}, ` : ''}
                                {req.district}
                                {req.technicianName ? ` • Technician: ${req.technicianName}` : ''}
                                {resolvedTechPhone ? ` • ${resolvedTechPhone}` : ''}
                              </div>
                              <JobWorkflowStepper status={req.status} />
                              {req.status === 'COMPLETED' && myReviewsByJobId[req.id] && (
                                <div className="cust-review-summary">
                                  <div className="cust-review-summary-head">
                                    <span className="cust-review-stars" aria-label={`${myReviewsByJobId[req.id].rating} out of 5 stars`}>
                                      {'★'.repeat(myReviewsByJobId[req.id].rating)}
                                      {'☆'.repeat(5 - myReviewsByJobId[req.id].rating)}
                                    </span>
                                    <span className="dash-card-pill green">Reviewed</span>
                                  </div>
                                  {myReviewsByJobId[req.id].comment && (
                                    <p className="cust-review-comment">
                                      {myReviewsByJobId[req.id].comment}
                                    </p>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>
              )}
            </section>
          )}

          {activeTab === 'MESSAGES' && (
            <MessagesPage
              currentUser={user}
              isVerifiedTech={isVerifiedTech}
              jobs={allChatJobs}
              chatSummariesByJobId={chatSummariesByJobId}
              selectedJobId={selectedChatJobId}
              onSelectJobId={setSelectedChatJobId}
              onMessagesSeen={handleChatSeen}
              onBackToActivity={() => setActiveTab('ACTIVITY')}
              resolveTechnicianPhone={(req) =>
                req.technicianPhone ||
                (req.technicianName
                  ? techPhonesByName[req.technicianName.trim().toLowerCase()]
                  : '') ||
                (req.targetTechnicianName
                  ? techPhonesByName[req.targetTechnicianName.trim().toLowerCase()]
                  : '') ||
                ''
              }
            />
          )}

          {activeTab === 'NOTIFICATIONS' && (
            <NotificationsPanel
              isVerifiedTech={isVerifiedTech}
              notifications={roleNotifications}
              readIds={readNotifIds}
              isAtOngoingLimit={isAtOngoingLimit}
              onMarkRead={handleMarkNotifRead}
              onMarkAllRead={handleMarkAllNotifsRead}
              onAcceptJob={handleAcceptJob}
              onDeclineJob={handleDeclineJob}
              onNavigateTab={setActiveTab}
              onSelectCategoryAndFind={(categoryName) => {
                setSelectedService(categoryName)
                setActiveTab('FIND_TECHNICIAN')
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
            />
          )}

          {activeTab === 'ACCOUNT' && (
            <AccountSection
              user={user}
              onUserUpdate={onUserUpdate}
              onLogout={onLogout}
              onNavigateTab={setActiveTab}
              onDisputeCreated={(created) =>
                setMyDisputes((prev) => [created, ...prev.filter((d) => d.id !== created.id)])
              }
            />
          )}

          {activeTab === 'FIND_TECHNICIAN' && selectedService && (
            <section className="dash-section">
              <div className="cust-finder-topbar">
                <button
                  type="button"
                  className="tech-back-btn"
                  onClick={() => {
                    setSelectedService(null)
                    setActiveTab('HOME')
                  }}
                >
                  &larr; Back to Services
                </button>
                <span className="dash-selected-pill">
                  Category: <strong>{selectedService}</strong>
                </span>
              </div>

              <CustomerTechnicianFinder
                key={selectedService}
                selectedService={selectedService}
                user={user}
                liveCoords={custLiveCoords}
                livePlaceName={custLivePlace}
                liveDistrictName={custLiveDistrict}
                gpsStatus={custGpsStatus}
                onRetryGps={retryCustomerGps}
                onRequestSent={(jobItem) =>
                  setMyRequests((prev) => {
                    const exists = prev.some((r) => r.id === jobItem.id)
                    return exists
                      ? prev.map((r) => (r.id === jobItem.id ? jobItem : r))
                      : [jobItem, ...prev]
                  })
                }
                onJobAccepted={(acceptedJob) => {
                  setMyRequests((prev) => {
                    const exists = prev.some((r) => r.id === acceptedJob.id)
                    return exists
                      ? prev.map((r) => (r.id === acceptedJob.id ? acceptedJob : r))
                      : [acceptedJob, ...prev]
                  })
                  setSelectedService(null)
                  setActiveTab('ACTIVITY')
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                }}
              />
            </section>
          )}

          {activeTab === 'BECOME_TECHNICIAN' && (
            <BecomeTechnician user={user} onBack={() => setActiveTab('HOME')} />
          )}

          {activeTab === 'FAQ' && <FaqSection />}
        </main>
      </div>

      {/* Required Completed Work Proof Photo Modal */}
      {completingJob && (
        <div
          className="cust-profile-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Upload completed work photo"
          onClick={closeCompleteModal}
        >
          <div className="tech-complete-modal" onClick={(e) => e.stopPropagation()}>
            <div className="cust-profile-modal-head">
              <div>
                <h3>Complete Job &amp; Proof Photo</h3>
                <p className="tech-complete-sub">
                  {completingJob.title} &bull; Customer: <strong>{completingJob.customerName}</strong>
                </p>
              </div>
              <button
                type="button"
                className="cust-profile-modal-close"
                disabled={completingBusy}
                onClick={closeCompleteModal}
                aria-label="Close modal"
              >
                &times;
              </button>
            </div>

            {completionError && <div className="tech-form-error">{completionError}</div>}

            <div className="tech-complete-upload-box">
              {completionPhoto ? (
                <div className="tech-complete-preview-wrap">
                  <img
                    src={completionPhoto}
                    alt="Completed work proof"
                    className="tech-complete-preview-img"
                  />
                  <div className="tech-complete-preview-actions">
                    <button
                      type="button"
                      className="tech-pro-link-btn"
                      onClick={handleOpenCamera}
                    >
                      Retake Photo
                    </button>
                    <label className="tech-pro-link-btn" style={{ cursor: 'pointer' }}>
                      Upload Another
                      <input
                        type="file"
                        accept="image/*"
                        hidden
                        onChange={handleCompletionFileChange}
                      />
                    </label>
                    <button
                      type="button"
                      className="tech-ring-decline-btn"
                      onClick={() => setCompletionPhoto('')}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ) : cameraOpen ? (
                <div className="tech-camera-stage">
                  <video
                    ref={cameraVideoRef}
                    autoPlay
                    playsInline
                    muted
                    className="tech-camera-video"
                  />
                  <div className="tech-camera-controls">
                    <button
                      type="button"
                      className="tech-pro-link-btn"
                      onClick={stopCameraStream}
                    >
                      Cancel Camera
                    </button>
                    <button
                      type="button"
                      className="tech-capture-photo-btn"
                      onClick={handleCaptureCameraPhoto}
                    >
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                        <circle cx="12" cy="13" r="4" />
                      </svg>
                      <span>Capture Photo</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="tech-complete-dropzone">
                  <div className="tech-complete-icon-badge" aria-hidden="true">
                    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" fill="currentColor" fillOpacity="0.14" />
                      <circle cx="12" cy="13" r="4" />
                    </svg>
                  </div>
                  <strong>Add Completed Work Photo *</strong>
                  <span className="tech-complete-drop-hint">
                    Take a live photo or upload from device to mark this job Done
                  </span>
                  <div className="tech-complete-source-actions">
                    <button
                      type="button"
                      className="tech-capture-photo-btn"
                      onClick={handleOpenCamera}
                    >
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                        <circle cx="12" cy="13" r="4" />
                      </svg>
                      <span>Take Photo</span>
                    </button>
                    <label className="tech-upload-photo-btn">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                        <polyline points="17 8 12 3 7 8" />
                        <line x1="12" y1="3" x2="12" y2="15" />
                      </svg>
                      <span>Upload Photo</span>
                      <input
                        type="file"
                        accept="image/*"
                        hidden
                        onChange={handleCompletionFileChange}
                      />
                    </label>
                  </div>
                </div>
              )}
            </div>

            <div className="cust-profile-modal-foot">
              <button
                type="button"
                className="tech-pro-link-btn"
                disabled={completingBusy}
                onClick={closeCompleteModal}
              >
                Cancel
              </button>
              <button
                type="button"
                className="tech-complete-job-btn"
                disabled={completingBusy || !completionPhoto}
                onClick={handleConfirmCompleteJob}
              >
                {completingBusy ? 'Saving...' : 'Confirm & Mark Done ✓'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Activity Job Contact & Actions Popup Modal */}
      {activePopupData && (
        <div
          className="cust-profile-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Service request details and contact actions"
          onClick={() => setSelectedActivityJob(null)}
        >
          <div className="activity-action-modal" onClick={(e) => e.stopPropagation()}>
            <div className="cust-profile-modal-head">
              <div className="activity-modal-title-wrap">
                <div className="activity-modal-title-row">
                  <h3>{activePopupData.job.title}</h3>
                  <span
                    className={`dash-card-pill ${activePopupData.job.status === 'COMPLETED'
                      ? 'green'
                      : activePopupData.job.status === 'ACCEPTED'
                        ? 'amber'
                        : activePopupData.job.status === 'DECLINED'
                          ? 'red'
                          : 'navy'
                      }`}
                  >
                    {activePopupData.job.status}
                  </span>
                </div>
                <p className="tech-complete-sub">
                  {activePopupData.job.category} &bull;{' '}
                  {activePopupData.job.town ? `${activePopupData.job.town}, ` : ''}
                  {activePopupData.job.district}
                  {activePopupData.personName
                    ? ` • ${activePopupData.personLabel}: ${activePopupData.personName}`
                    : ''}
                  {activePopupData.phone ? ` • ${activePopupData.phone}` : ''}
                </p>
              </div>
              <button
                type="button"
                className="cust-profile-close"
                onClick={() => setSelectedActivityJob(null)}
                aria-label="Close request details"
              >
                &times;
              </button>
            </div>

            {activePopupData.job.workPhoto && (
              <img
                className="activity-modal-photo"
                src={activePopupData.job.workPhoto}
                alt={`${activePopupData.job.title} completed work`}
              />
            )}

            {activePopupData.job.description && (
              <p className="activity-modal-notes">{activePopupData.job.description}</p>
            )}

            <JobWorkflowStepper status={activePopupData.job.status} />

            <div className="activity-modal-actions">
              <ContactActionButtons
                phone={activePopupData.phone}
                unreadCount={chatSummariesByJobId[activePopupData.job.id]?.unreadCount || 0}
                onOpenChat={() => {
                  const id = activePopupData.job.id
                  setSelectedActivityJob(null)
                  openJobChatPage(id)
                }}
              />

              {activePopupData.kind === 'TECH_ONGOING' && (
                <button
                  type="button"
                  className="tech-complete-job-btn"
                  onClick={() => {
                    const job = activePopupData.job
                    setSelectedActivityJob(null)
                    openCompleteModal(job)
                  }}
                >
                  ✓ Complete Job
                </button>
              )}

              {activePopupData.kind === 'BOOKED' &&
                activePopupData.job.status === 'COMPLETED' &&
                !myReviewsByJobId[activePopupData.job.id] && (
                  <button
                    type="button"
                    className="cust-rate-btn"
                    onClick={() => {
                      const job = activePopupData.job
                      setSelectedActivityJob(null)
                      openReviewModal(job)
                    }}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 21 12 17.77 5.82 21 7 14.14 2 9.27l6.91-1.01L12 2z" />
                    </svg>
                    <span>Rate &amp; Review</span>
                  </button>
                )}
            </div>

            {activePopupData.kind === 'BOOKED' &&
              activePopupData.job.status === 'COMPLETED' &&
              myReviewsByJobId[activePopupData.job.id] && (
                <div className="cust-review-summary">
                  <div className="cust-review-summary-head">
                    <span
                      className="cust-review-stars"
                      aria-label={`${myReviewsByJobId[activePopupData.job.id].rating} out of 5 stars`}
                    >
                      {'★'.repeat(myReviewsByJobId[activePopupData.job.id].rating)}
                      {'☆'.repeat(5 - myReviewsByJobId[activePopupData.job.id].rating)}
                    </span>
                    <span className="dash-card-pill green">Reviewed</span>
                  </div>
                  {myReviewsByJobId[activePopupData.job.id].comment && (
                    <p className="cust-review-comment">
                      {myReviewsByJobId[activePopupData.job.id].comment}
                    </p>
                  )}
                </div>
              )}
          </div>
        </div>
      )}

      {/* Customer Rate & Review Modal for Completed Jobs */}
      {reviewingJob && (
        <div
          className="cust-profile-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Rate and review technician"
          onClick={closeReviewModal}
        >
          <div className="tech-complete-modal" onClick={(e) => e.stopPropagation()}>
            <div className="cust-profile-modal-head">
              <div>
                <h3>Rate &amp; Review</h3>
                <p className="tech-complete-sub">
                  {reviewingJob.title} &bull; {reviewingJob.technicianName || reviewingJob.targetTechnicianName || 'Technician'}
                </p>
              </div>
              <button
                type="button"
                className="cust-profile-close"
                disabled={reviewSaving}
                onClick={closeReviewModal}
                aria-label="Close review dialog"
              >
                &times;
              </button>
            </div>

            <div className="cust-review-modal-body">
              {reviewError && <div className="tech-form-error">{reviewError}</div>}

              <div>
                <span className="cust-review-label">Your Rating</span>
                <div className="cust-star-picker" role="radiogroup" aria-label="Star rating">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      className={`cust-star-btn ${star <= reviewRating ? 'active' : ''}`}
                      onClick={() => setReviewRating(star)}
                      aria-label={`${star} star${star === 1 ? '' : 's'}`}
                    >
                      ★
                    </button>
                  ))}
                  <span className="cust-rating-score">{reviewRating}/5</span>
                </div>
              </div>

              <div>
                <label htmlFor="jobReviewFeedback" className="cust-review-label">
                  Feedback (Optional)
                </label>
                <textarea
                  id="jobReviewFeedback"
                  className="cust-review-textarea"
                  rows={3}
                  maxLength={1000}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share how the technician handled the job..."
                />
              </div>
            </div>

            <div className="cust-profile-modal-foot">
              <button
                type="button"
                className="tech-pro-link-btn"
                disabled={reviewSaving}
                onClick={closeReviewModal}
              >
                Cancel
              </button>
              <button
                type="button"
                className="tech-complete-job-btn"
                disabled={reviewSaving}
                onClick={handleSubmitReview}
              >
                {reviewSaving ? 'Submitting...' : 'Submit Review'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Dashboard
