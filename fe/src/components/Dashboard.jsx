import { useCallback, useEffect, useRef, useState } from 'react'
import logoNavy from '../assets/fixlanka-logo-navy.png'
import techniciansImg from '../assets/technicians.png'
import verifiedBadgeImg from '../assets/verified-badge.png'
import welcomeTechImg from '../assets/welcome-technician.png'
import { SERVICES } from '../constants/services'
import AccountSection from './AccountSection'
import BecomeTechnician from './BecomeTechnician'
import CustomerTechnicianFinder from './CustomerTechnicianFinder'
import {
  TechnicianShowcaseSection,
  TechnicianWorkHistoryCard,
} from './TechnicianPortfolioMap'
import VerifiedBadge from './VerifiedBadge'
import { getAuthToken } from '../utils/authStorage'
import {
  fetchOneShotLiveLocation,
  reverseLookupEnglish,
  startLiveLocationWatch,
} from '../utils/liveLocation'
import './Dashboard.css'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8082'

function buildPhoneLinks(rawPhone) {
  if (!rawPhone) return null
  const trimmed = String(rawPhone).trim()
  const digits = trimmed.replace(/\D/g, '')
  if (!digits) return null
  let intlDigits = digits
  if (digits.startsWith('0')) {
    intlDigits = `94${digits.slice(1)}`
  } else if (digits.length === 9) {
    intlDigits = `94${digits}`
  }
  return {
    display: trimmed.startsWith('+') ? trimmed : `+${intlDigits}`,
    telHref: `tel:+${intlDigits}`,
    waHref: `https://wa.me/${intlDigits}`,
  }
}

function ContactActionButtons({ phone }) {
  const links = buildPhoneLinks(phone)
  if (!links) return null
  return (
    <div className="contact-actions-row">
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
    setTimeout(() => ctx.close().catch(() => {}), 800)
  } catch {
    // Browser autoplay guard may block sound prior to user gesture
  }
}

const NAV_ITEMS = [
  { id: 'HOME', label: 'HOME' },
  { id: 'ACTIVITY', label: 'ACTIVITY' },
  { id: 'NOTIFICATIONS', label: 'NOTIFICATIONS' },
  { id: 'ACCOUNT', label: 'ACCOUNT' },
  { id: 'HOTLINE', label: 'HOTLINE' },
  { id: 'FAQ', label: 'FAQ' },
]

const FAQS = [
  {
    q: 'How do I book a technician on FixLanka?',
    a: 'Select a service category from Home or search for the repair you need to request a verified professional.',
  },
  {
    q: 'Are FixLanka technicians verified?',
    a: 'Yes, every plumber, electrician, and mechanic is identity-checked and skill-verified before onboarding.',
  },
  {
    q: 'How can I reach urgent support?',
    a: 'Use the Hotline tab in the sidebar anytime for 24/7 assistance across Sri Lanka.',
  },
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
    case 'HOTLINE':
      return (
        <svg viewBox="0 0 24 24" fill="none">
          <path
            d="M6.4 3.5h2.7c.8 0 1.4.5 1.6 1.3l.6 2.6c.1.6-.1 1.3-.5 1.7l-1.3 1.3a13.2 13.2 0 0 0 4.6 4.6l1.3-1.3c.4-.4 1.1-.6 1.7-.5l2.6.6c.8.2 1.3.8 1.3 1.6v2.7a2 2 0 0 1-2.2 2A16.8 16.8 0 0 1 4.4 5.7a2 2 0 0 1 2-2.2Z"
            fill="currentColor"
            fillOpacity="0.22"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M14.8 5.2a4.8 4.8 0 0 1 4 4M14.8 8.4a2 2 0 0 1 1.6 1.6"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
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
  const [openFaq, setOpenFaq] = useState(0)
  const [selectedService, setSelectedService] = useState(null)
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

  const isVerifiedTech = user.role === 'TECHNICIAN'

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
    if (isVerifiedTech) return
    return startLiveLocationWatch({
      onLocation: applyCustomerLocation,
      onStatus: setCustGpsStatus,
    })
  }, [isVerifiedTech, applyCustomerLocation])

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
      ])
        .then(([appData, historyData, acceptedData, availableData]) => {
          if (!active) return
          if (appData) setMyApplication(appData)
          if (Array.isArray(historyData)) setWorkItems(historyData)
          if (Array.isArray(acceptedData)) setAcceptedJobs(acceptedData)
          if (Array.isArray(availableData)) setAvailableJobs(availableData)
        })
        .catch(() => {})
    } else {
      Promise.all([
        fetch(`${API_BASE_URL}/api/jobs/my-requests`, {
          headers: { Authorization: `Bearer ${token}` },
        }).then((res) => (res.ok ? res.json() : [])),
        fetch(`${API_BASE_URL}/api/technician/directory`, {
          headers: { Authorization: `Bearer ${token}` },
        }).then((res) => (res.ok ? res.json() : [])),
      ])
        .then(([rows, dirRows]) => {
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
        })
        .catch(() => {})
    }

    return () => {
      active = false
    }
  }, [isVerifiedTech])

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
        .catch(() => {})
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

  const hasOpenCustomerReq = !isVerifiedTech && myRequests.some((r) => r.status === 'OPEN')

  // Poll customer's open requests every 3s and move automatically to ACTIVITY when accepted
  useEffect(() => {
    if (isVerifiedTech || !hasOpenCustomerReq) return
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
  }, [isVerifiedTech, hasOpenCustomerReq])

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
    const res = await fetch(`${API_BASE_URL}/api/jobs/${jobId}/accept`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    })
    if (res.ok) {
      const accepted = await res.json()
      setAcceptedJobs((prev) => [accepted, ...prev])
      setAvailableJobs((prev) => prev.filter((j) => j.id !== jobId))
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

  const handleCompleteJob = async (jobId) => {
    const token = getAuthToken()
    if (!token) return
    const res = await fetch(`${API_BASE_URL}/api/jobs/${jobId}/complete`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({}),
    })
    if (res.ok) {
      const updated = await res.json()
      setAcceptedJobs((prev) => prev.map((j) => (j.id === jobId ? updated : j)))
    }
  }

  useEffect(() => {
    const syncUserRole = () => {
      const token = getAuthToken()
      if (!token || !onUserUpdate) return
      fetch(`${API_BASE_URL}/api/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((latest) => {
          if (latest) onUserUpdate(latest)
        })
        .catch(() => {})
    }
    window.addEventListener('focus', syncUserRole)
    return () => window.removeEventListener('focus', syncUserRole)
  }, [onUserUpdate])

  const { greeting, timeText, dateText } = getSriLankaTimeInfo(now)
  const firstName = user.fullName?.trim().split(/\s+/)[0] || 'there'

  const filteredServices = SERVICES.filter((s) =>
    s.name.toLowerCase().includes(searchQuery.trim().toLowerCase())
  )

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
                  setActiveTab(item.id)
                  setMenuOpen(false)
                }}
                title={item.label}
                aria-label={item.label}
                aria-current={isActive ? 'page' : undefined}
              >
                <span className="dash-nav-icon">
                  <NavIcon id={item.id} />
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
              <span className="dash-bell-dot" />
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
                <span className="dash-user-name">
                  {user.fullName}
                  {user.role === 'TECHNICIAN' && <VerifiedBadge size={16} />}
                </span>
                <svg
                  className="dash-chevron"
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
                  onClick={() => handleAcceptJob(incomingRingJob.id)}
                >
                  Accept Job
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
                    serviceOptions={SERVICES.map((s) => s.name)}
                    showAddForm={showAddWorkForm}
                    setShowAddForm={setShowAddWorkForm}
                    onWorkItemsChange={setWorkItems}
                  />
                </div>
              )}

              <div className="dash-categories-panel">
                <div className="dash-categories-head">
                  <h2>Services</h2>
                  <div className="dash-services-head-right">
                    {!isVerifiedTech && (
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
                    )}
                  </div>
                </div>

                {filteredServices.length > 0 ? (
                  <div className="dash-categories-grid">
                    {filteredServices.map((service) => {
                      const isSelected = selectedService === service.name
                      return (
                        <button
                          key={service.id}
                          type="button"
                          className={`dash-cat-item ${isSelected ? 'selected' : ''}`}
                          onClick={() => {
                            if (!isVerifiedTech) {
                              setSelectedService(service.name)
                              setActiveTab('FIND_TECHNICIAN')
                              window.scrollTo({ top: 0, behavior: 'smooth' })
                            } else {
                              setSelectedService(isSelected ? null : service.name)
                            }
                          }}
                        >
                          <div className="dash-cat-tile">
                            <img src={service.icon} alt={service.name} />
                          </div>
                          <span className="dash-cat-label">{service.name}</span>
                        </button>
                      )
                    })}
                  </div>
                ) : (
                  <div className="dash-empty">
                    No services matched &ldquo;{searchQuery}&rdquo;.
                  </div>
                )}
              </div>
            </section>
          )}

          {activeTab === 'ACTIVITY' && (
            <section className="dash-section">
              <h2 className="dash-page-title">
                {isVerifiedTech ? 'Accepted Jobs & Customer Requests' : 'My Service Requests'}
              </h2>
              {isVerifiedTech ? (
                <>
                  <div className="dash-panel">
                    <div className="dash-categories-head">
                      <h2>Customer Requests ({availableJobs.length})</h2>
                    </div>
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
                                    onClick={() => handleAcceptJob(job.id)}
                                  >
                                    Accept Job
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
                      <h2>Accepted &amp; Completed Work History ({acceptedJobs.length})</h2>
                    </div>
                    {acceptedJobs.length === 0 && workItems.length === 0 ? (
                      <p className="dash-empty-text">
                        No accepted or completed jobs yet. Accept customer requests above to see them
                        here and highlight locations on your coverage map.
                      </p>
                    ) : (
                      <div className="tech-activity-history-list">
                        {acceptedJobs.map((job) => (
                          <div key={`acc-${job.id}`} className="tech-activity-history-row">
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
                                {job.status === 'ACCEPTED' ? (
                                  <button
                                    type="button"
                                    className="tech-mini-action-btn"
                                    onClick={() => handleCompleteJob(job.id)}
                                  >
                                    Mark Completed
                                  </button>
                                ) : (
                                  <span className="dash-card-pill green">COMPLETED</span>
                                )}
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
                              <ContactActionButtons phone={job.customerPhone} />
                            </div>
                          </div>
                        ))}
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
                        const resolvedTechPhone =
                          req.technicianPhone ||
                          (req.technicianName
                            ? techPhonesByName[req.technicianName.trim().toLowerCase()]
                            : '') ||
                          (req.targetTechnicianName
                            ? techPhonesByName[req.targetTechnicianName.trim().toLowerCase()]
                            : '') ||
                          ''
                        return (
                          <div key={req.id} className="tech-activity-history-row">
                            <div className="tech-activity-body">
                              <div className="tech-activity-top">
                                <strong>{req.title}</strong>
                                <span
                                  className={`dash-card-pill ${
                                    req.status === 'COMPLETED'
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
                              <div className="tech-activity-meta">
                                {req.category} &bull; {req.town ? `${req.town}, ` : ''}
                                {req.district}
                                {req.technicianName ? ` • Technician: ${req.technicianName}` : ''}
                                {resolvedTechPhone ? ` • ${resolvedTechPhone}` : ''}
                              </div>
                              {(req.status === 'ACCEPTED' || req.status === 'COMPLETED') && (
                                <ContactActionButtons phone={resolvedTechPhone} />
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

          {activeTab === 'NOTIFICATIONS' && (
            <section className="dash-section">
              <h2 className="dash-page-title">Notifications</h2>
              <div className="dash-panel">
                {isVerifiedTech &&
                  availableJobs
                    .filter((j) => j.targetTechnicianId === user.id)
                    .map((job) => (
                      <div key={`n-${job.id}`} className="dash-notif-item">
                        <span className="dash-notif-dot" style={{ background: '#ef4444' }} />
                        <div style={{ flex: 1 }}>
                          <h4>
                            Incoming {job.category} Request from {job.customerName}
                          </h4>
                          <p>
                            Location: {job.town ? `${job.town}, ` : ''}
                            {job.district}{' '}
                            {job.customerPhone ? `• Phone: ${job.customerPhone}` : ''}
                          </p>
                        </div>
                        <div className="tech-activity-actions">
                          <button
                            type="button"
                            className="tech-mini-accept-btn"
                            onClick={() => handleAcceptJob(job.id)}
                          >
                            Accept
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
                    ))}
                <div className="dash-notif-item">
                  <span className="dash-notif-dot" />
                  <div>
                    <h4>Welcome to FixLanka</h4>
                    <p>
                      Your account ({user.email}) is active. Explore verified technicians from Home.
                    </p>
                  </div>
                </div>
              </div>
            </section>
          )}

          {activeTab === 'ACCOUNT' && (
            <AccountSection
              user={user}
              onUserUpdate={onUserUpdate}
              onLogout={onLogout}
              onNavigateTab={setActiveTab}
            />
          )}

          {activeTab === 'HOTLINE' && (
            <section className="dash-section">
              <h2 className="dash-page-title">Hotline</h2>
              <div className="dash-panel dash-hotline-card">
                <span className="dash-card-pill green">24/7 Support</span>
                <h3>FixLanka Support Hotline</h3>
                <p>Need urgent help with a repair or booking? Reach our support desk directly.</p>
                <div className="dash-hotline-number">+94 11 234 5678</div>
              </div>
            </section>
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

          {activeTab === 'FAQ' && (
            <section className="dash-section">
              <h2 className="dash-page-title">FAQ</h2>
              <div className="dash-faq-list">
                {FAQS.map((item, idx) => {
                  const expanded = openFaq === idx
                  return (
                    <div key={item.q} className="dash-faq-item">
                      <button
                        type="button"
                        className="dash-faq-q"
                        onClick={() => setOpenFaq(expanded ? -1 : idx)}
                        aria-expanded={expanded}
                      >
                        <span>{item.q}</span>
                        <span>{expanded ? '−' : '+'}</span>
                      </button>
                      {expanded && <p className="dash-faq-a">{item.a}</p>}
                    </div>
                  )
                })}
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  )
}

export default Dashboard
