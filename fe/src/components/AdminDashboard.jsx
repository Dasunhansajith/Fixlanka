import { useCallback, useEffect, useMemo, useState } from 'react'
import logoWhite from '../assets/fixlanka-logo-white.png'
import { SERVICES } from '../constants/services'
import { getAuthToken } from '../utils/authStorage'
import VerifiedBadge from './VerifiedBadge'
import {
  ADMIN_NAV_GROUPS,
  INITIAL_CATEGORIES,
  INITIAL_DISPUTES,
  INITIAL_QUOTES,
  INITIAL_REVIEWS,
  ROLE_MATRIX,
  SRI_LANKA_LOCATIONS,
} from './adminData'
import './AdminDashboard.css'

const SERVICE_ICON_MAP = Object.fromEntries(SERVICES.map((s) => [s.name, s.icon]))

function getJobStatusColor(status) {
  if (status === 'COMPLETED') return 'green'
  if (status === 'ACCEPTED') return 'amber'
  if (status === 'DECLINED') return 'red'
  return 'blue'
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8082'

function AdminIcon({ name }) {
  switch (name) {
    case 'dashboard':
      return (
        <svg viewBox="0 0 24 24" fill="none">
          <rect x="3" y="3" width="8" height="8" rx="2" fill="currentColor" fillOpacity="0.25" stroke="currentColor" strokeWidth="1.9" />
          <rect x="13" y="3" width="8" height="5" rx="2" stroke="currentColor" strokeWidth="1.9" />
          <rect x="13" y="10" width="8" height="11" rx="2" fill="currentColor" fillOpacity="0.25" stroke="currentColor" strokeWidth="1.9" />
          <rect x="3" y="13" width="8" height="8" rx="2" stroke="currentColor" strokeWidth="1.9" />
        </svg>
      )
    case 'people':
      return (
        <svg viewBox="0 0 24 24" fill="none">
          <circle cx="9" cy="8" r="3.4" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="1.9" />
          <path d="M3.5 19c.6-2.7 2.8-4.3 5.5-4.3s4.9 1.6 5.5 4.3" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
          <circle cx="16.8" cy="9.2" r="2.4" stroke="currentColor" strokeWidth="1.8" />
          <path d="M16.5 14.5c2 0 3.7 1.2 4.2 3.3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      )
    case 'services':
      return (
        <svg viewBox="0 0 24 24" fill="none">
          <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.7-3.7a6 6 0 0 1-7.9 7.9l-6.9 6.9a2.1 2.1 0 0 1-3-3l6.9-6.9a6 6 0 0 1 7.9-7.9l-3.7 3.7Z" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
        </svg>
      )
    case 'marketplace':
      return (
        <svg viewBox="0 0 24 24" fill="none">
          <rect x="3.5" y="7" width="17" height="13" rx="2.5" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="1.9" />
          <path d="M8.5 7V5a3.5 3.5 0 0 1 7 0v2M3.5 12h17" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
        </svg>
      )
    case 'trust':
      return (
        <svg viewBox="0 0 24 24" fill="none">
          <path d="M12 3 4.5 6.3V12c0 4.6 3.2 8.4 7.5 9.5 4.3-1.1 7.5-4.9 7.5-9.5V6.3L12 3Z" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
          <path d="m9 12 2 2 4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    case 'reports':
      return (
        <svg viewBox="0 0 24 24" fill="none">
          <rect x="3.5" y="3.5" width="17" height="17" rx="3" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.9" />
          <path d="M8 16v-4M12 16V8M16 16v-6" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
        </svg>
      )
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="3.2" fill="currentColor" fillOpacity="0.25" stroke="currentColor" strokeWidth="1.9" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.08a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.08a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" stroke="currentColor" strokeWidth="1.7" />
        </svg>
      )
  }
}

function formatDateTime(iso) {
  if (!iso) return '—'
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Colombo',
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(iso))
  } catch {
    return iso
  }
}

function getPageHeader(sectionId) {
  const map = {
    dashboard: { kicker: 'FIXLANKA ADMIN', title: '01. Dashboard' },
    people: { kicker: 'FIXLANKA ADMIN', title: '02. People Management' },
    services: { kicker: 'FIXLANKA ADMIN', title: '03. Service Management' },
    marketplace: { kicker: 'FIXLANKA ADMIN', title: '04. Marketplace Operations' },
    trust: { kicker: 'FIXLANKA ADMIN', title: '05. Trust & Communication' },
    reports: { kicker: 'FIXLANKA ADMIN', title: '06. Reports & Analytics' },
    admin: { kicker: 'FIXLANKA ADMIN', title: '07. Administration & Settings' },
  }
  return map[sectionId] || map.dashboard
}

function parseDocValue(raw) {
  if (!raw) return { name: '', url: '' }
  const idx = raw.indexOf('::')
  if (idx === -1) return { name: 'Document', url: raw }
  return { name: raw.slice(0, idx), url: raw.slice(idx + 2) }
}

function AdminDashboard({ user, onLogout }) {
  const [activePage, setActivePage] = useState('dashboard')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [notice, setNotice] = useState(null)

  // Live backend state
  const [overview, setOverview] = useState(null)
  const [users, setUsers] = useState([])
  const [applications, setApplications] = useState([])
  const [adminJobs, setAdminJobs] = useState([])
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)

  // Filters & modals
  const [roleFilter, setRoleFilter] = useState('ALL')
  const [appStatusFilter, setAppStatusFilter] = useState('ALL')
  const [techCategoryFilter, setTechCategoryFilter] = useState('ALL')
  const [selectedApp, setSelectedApp] = useState(null)

  // Interactive management states
  const [categories, setCategories] = useState(INITIAL_CATEGORIES)
  const [newSubInputs, setNewSubInputs] = useState({})
  const [locations, setLocations] = useState(SRI_LANKA_LOCATIONS)
  const [quotes, setQuotes] = useState(INITIAL_QUOTES)
  const [reviews, setReviews] = useState(INITIAL_REVIEWS)
  const [disputes, setDisputes] = useState(INITIAL_DISPUTES)
  const [notifDraft, setNotifDraft] = useState({ audience: 'All Users', title: '', message: '' })
  const [sentNotifs, setSentNotifs] = useState([
    { id: 1, audience: 'Pending Technicians', title: 'Complete NIC Verification', sentAt: 'Today, 09:00 AM' },
  ])
  const [systemSettings, setSystemSettings] = useState({
    platformName: 'FixLanka Marketplace',
    commissionRate: '10',
    hotlineNumber: '+94 11 234 5678',
    supportEmail: 'support@fixlanka.lk',
    autoApproveVerified: false,
    maintenanceMode: false,
  })

  const apiFetch = useCallback(async (path, options = {}) => {
    const token = getAuthToken()
    const res = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        ...(options.headers || {}),
      },
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      throw new Error(data.message || 'Admin request failed.')
    }
    return data
  }, [])

  const loadAllAdminData = useCallback(async () => {
    try {
      const [ov, usr, apps, jobRows, logRows] = await Promise.all([
        apiFetch('/api/admin/overview'),
        apiFetch('/api/admin/users'),
        apiFetch('/api/admin/applications'),
        apiFetch('/api/admin/jobs'),
        apiFetch('/api/admin/logs'),
      ])
      setOverview(ov)
      setUsers(usr)
      setApplications(apps)
      setAdminJobs(Array.isArray(jobRows) ? jobRows : [])
      setLogs(logRows)
    } catch (err) {
      setNotice({ type: 'error', text: err.message })
    } finally {
      setLoading(false)
    }
  }, [apiFetch])

  useEffect(() => {
    let active = true
    Promise.all([
      apiFetch('/api/admin/overview'),
      apiFetch('/api/admin/users'),
      apiFetch('/api/admin/applications'),
      apiFetch('/api/admin/jobs'),
      apiFetch('/api/admin/logs'),
    ])
      .then(([ov, usr, apps, jobRows, logRows]) => {
        if (!active) return
        setOverview(ov)
        setUsers(usr)
        setApplications(apps)
        setAdminJobs(Array.isArray(jobRows) ? jobRows : [])
        setLogs(logRows)
      })
      .catch((err) => {
        if (active) setNotice({ type: 'error', text: err.message })
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [apiFetch])

  // Auto-refresh live admin metrics & customer technician picks every 10s
  useEffect(() => {
    const timer = setInterval(() => {
      loadAllAdminData()
    }, 10000)
    return () => clearInterval(timer)
  }, [loadAllAdminData])

  const showNotice = (type, text) => {
    setNotice({ type, text })
  }

  const recordAdminLog = async (action, targetSummary, details) => {
    try {
      const saved = await apiFetch('/api/admin/logs', {
        method: 'POST',
        body: JSON.stringify({ action, targetSummary, details }),
      })
      setLogs((prev) => [saved, ...prev])
    } catch {
      // Keep UI responsive even if audit log request fails transiently
    }
  }

  const handleRoleChange = async (userId, newRole) => {
    try {
      await apiFetch(`/api/admin/users/${userId}/role`, {
        method: 'PUT',
        body: JSON.stringify({ role: newRole }),
      })
      showNotice('success', `User role updated to ${newRole}.`)
      await loadAllAdminData()
    } catch (err) {
      showNotice('error', err.message)
    }
  }

  const handleDeleteUser = async (targetUser) => {
    if (!window.confirm(`Delete ${targetUser.fullName} (${targetUser.email})?`)) return
    try {
      await apiFetch(`/api/admin/users/${targetUser.id}`, { method: 'DELETE' })
      showNotice('success', `Deleted user ${targetUser.email}.`)
      await loadAllAdminData()
    } catch (err) {
      showNotice('error', err.message)
    }
  }

  const handleApplicationDecision = async (appId, status) => {
    try {
      const updated = await apiFetch(`/api/admin/applications/${appId}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status }),
      })
      if (selectedApp?.id === appId) setSelectedApp(updated)
      showNotice('success', `Application #${appId} marked as ${status}.`)
      await loadAllAdminData()
    } catch (err) {
      showNotice('error', err.message)
    }
  }

  const scrollToSubSection = (elementId) => {
    window.requestAnimationFrame(() => {
      const el = document.getElementById(elementId)
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }

  const navigateTo = (sectionId, subElementId) => {
    setActivePage(sectionId)
    setMobileMenuOpen(false)
    if (subElementId) {
      setTimeout(() => scrollToSubSection(subElementId), 40)
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const q = searchQuery.trim().toLowerCase()

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      if (roleFilter !== 'ALL' && u.role !== roleFilter) return false
      if (!q) return true
      return (
        u.fullName?.toLowerCase().includes(q) ||
        u.email?.toLowerCase().includes(q) ||
        u.district?.toLowerCase().includes(q) ||
        u.mobileNumber?.toLowerCase().includes(q)
      )
    })
  }, [users, roleFilter, q])

  const filteredApps = useMemo(() => {
    return applications.filter((a) => {
      if (appStatusFilter !== 'ALL' && a.status !== appStatusFilter) return false
      if (!q) return true
      return (
        a.fullName?.toLowerCase().includes(q) ||
        a.businessName?.toLowerCase().includes(q) ||
        a.district?.toLowerCase().includes(q) ||
        a.email?.toLowerCase().includes(q)
      )
    })
  }, [applications, appStatusFilter, q])

  const approvedTechnicians = useMemo(
    () =>
      applications.filter((a) => {
        if (a.status !== 'APPROVED') return false
        if (
          techCategoryFilter !== 'ALL' &&
          !a.serviceCategories?.includes(techCategoryFilter)
        ) {
          return false
        }
        if (!q) return true
        return (
          a.fullName?.toLowerCase().includes(q) ||
          a.businessName?.toLowerCase().includes(q) ||
          a.district?.toLowerCase().includes(q)
        )
      }),
    [applications, techCategoryFilter, q]
  )

  const approvedTechCountsByCategory = useMemo(() => {
    const counts = { ...(overview?.approvedCategoryCounts || {}) }
    if (Object.keys(counts).length === 0 && applications.length > 0) {
      applications.forEach((app) => {
        if (app.status !== 'APPROVED' || !Array.isArray(app.serviceCategories)) return
        app.serviceCategories.forEach((cat) => {
          counts[cat] = (counts[cat] || 0) + 1
        })
      })
    }
    return counts
  }, [overview, applications])

  const filteredAdminJobs = useMemo(() => {
    return adminJobs.filter((job) => {
      if (!q) return true
      return (
        job.customerName?.toLowerCase().includes(q) ||
        job.customerEmail?.toLowerCase().includes(q) ||
        job.targetTechnicianName?.toLowerCase().includes(q) ||
        job.technicianName?.toLowerCase().includes(q) ||
        job.category?.toLowerCase().includes(q) ||
        job.district?.toLowerCase().includes(q)
      )
    })
  }, [adminJobs, q])

  const pendingCount = overview?.pendingApplications ?? 0
  const headerInfo = getPageHeader(activePage)
  const currentNavSection = ADMIN_NAV_GROUPS.find((g) => g.id === activePage)

  const handleExportCsv = (type) => {
    const rows =
      type === 'users'
        ? [
            ['ID', 'Full Name', 'Email', 'Mobile', 'Role', 'Province', 'District', 'Provider'],
            ...users.map((u) => [
              u.id,
              u.fullName,
              u.email,
              u.mobileNumber || '',
              u.role,
              u.province || '',
              u.district || '',
              u.provider,
            ]),
          ]
        : [
            ['ID', 'Business Name', 'Applicant', 'Email', 'Mobile', 'Province', 'District', 'Status'],
            ...applications.map((a) => [
              a.id,
              a.businessName,
              a.fullName,
              a.email,
              a.mobileNumber,
              a.province,
              a.district,
              a.status,
            ]),
          ]

    const csv = rows
      .map((cols) => cols.map((v) => `"${String(v ?? '').replaceAll('"', '""')}"`).join(','))
      .join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `fixlanka-${type}-report.csv`
    link.click()
    URL.revokeObjectURL(url)
    recordAdminLog('EXPORT_REPORT', `Exported ${type} CSV`, `Downloaded ${rows.length - 1} records`)
  }

  return (
    <div className="admin-shell">
      {/* Left Admin Sidebar */}
      <aside className={`admin-sidebar ${mobileMenuOpen ? 'open' : ''}`} aria-label="FixLanka Admin navigation">
        <div className="admin-brand">
          <div className="admin-brand-logo">
            <img src={logoWhite} alt="FixLanka Admin" />
          </div>
          <div className="admin-brand-text">
            <span className="admin-brand-title">FIXLANKA ADMIN</span>
            <span className="admin-brand-badge">Admin</span>
          </div>
        </div>

        <nav className="admin-nav-scroll">
          {ADMIN_NAV_GROUPS.map((section) => {
            const isActive = activePage === section.id
            return (
              <button
                key={section.id}
                type="button"
                className={`admin-nav-btn ${isActive ? 'active' : ''}`}
                onClick={() => navigateTo(section.id)}
              >
                <span className="admin-nav-left">
                  <AdminIcon name={section.icon} />
                  <span>{section.label}</span>
                </span>
                {section.showPendingBadge && pendingCount > 0 && (
                  <span className="admin-nav-pill">{pendingCount}</span>
                )}
              </button>
            )
          })}
        </nav>

        <div className="admin-sidebar-footer">
          <button type="button" className="admin-logout-btn" onClick={onLogout}>
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Admin Workspace */}
      <div className="admin-main">
        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <button
              type="button"
              className="admin-mobile-toggle"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle admin menu"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <line x1="4" y1="7" x2="20" y2="7" />
                <line x1="4" y1="12" x2="20" y2="12" />
                <line x1="4" y1="17" x2="20" y2="17" />
              </svg>
            </button>
            <div>
              <span className="admin-breadcrumb-kicker">{headerInfo.kicker}</span>
              <h1 className="admin-topbar-title">{headerInfo.title}</h1>
            </div>
          </div>

          <div className="admin-topbar-right">
            <div className="admin-search">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1">
                <circle cx="11" cy="11" r="7.5" />
                <line x1="20" y1="20" x2="16.4" y2="16.4" />
              </svg>
              <input
                type="search"
                placeholder="Search users, technicians..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {pendingCount > 0 && (
              <button
                type="button"
                className="admin-alert-btn"
                onClick={() => navigateTo('people', 'sub-applications')}
              >
                <span>{pendingCount} Pending Approvals</span>
              </button>
            )}

            <div className="admin-profile-pill">
              <div className="admin-avatar">A</div>
              <span>{user?.fullName || 'Admin'}</span>
            </div>
          </div>
        </header>

        <main className="admin-content">
          {notice && (
            <div className={`admin-banner-notice ${notice.type}`}>
              <span>{notice.text}</span>
              <button type="button" className="admin-btn-ghost" onClick={() => setNotice(null)}>
                Dismiss
              </button>
            </div>
          )}

          {loading && !overview && (
            <div className="admin-card">
              <p className="admin-empty">Loading FixLanka platform metrics...</p>
            </div>
          )}

          {currentNavSection?.subLinks && (
            <div className="admin-jumpbar" aria-label="Section sub-topics">
              <span className="admin-jumpbar-label">Jump to:</span>
              {currentNavSection.subLinks.map((sub) => (
                <button
                  key={sub.id}
                  type="button"
                  className="admin-jump-pill"
                  onClick={() => scrollToSubSection(sub.id)}
                >
                  <span>{sub.label}</span>
                  {sub.showPendingBadge && pendingCount > 0 && (
                    <span className="admin-nav-pill">{pendingCount}</span>
                  )}
                </button>
              ))}
            </div>
          )}

          {/* 01. DASHBOARD */}
          {activePage === 'dashboard' && overview && (
            <>
              <div className="admin-kpi-grid">
                <div className="admin-kpi-card">
                  <div className="admin-kpi-top">
                    <span>Registered Users</span>
                    <span className="admin-status blue">Live DB</span>
                  </div>
                  <div className="admin-kpi-value">{overview.totalUsers}</div>
                  <div className="admin-kpi-sub">
                    {overview.totalCustomers} Customers • {overview.totalAdmins} Admins
                  </div>
                </div>

                <div className="admin-kpi-card">
                  <div className="admin-kpi-top">
                    <span>Verified Technicians</span>
                    <span className="admin-status green">Active</span>
                  </div>
                  <div className="admin-kpi-value">{overview.totalTechnicians}</div>
                  <div className="admin-kpi-sub">{overview.approvedApplications} approved partners</div>
                </div>

                <div className="admin-kpi-card">
                  <div className="admin-kpi-top">
                    <span>Pending Applications</span>
                    <span className="admin-status amber">Review</span>
                  </div>
                  <div className="admin-kpi-value">{overview.pendingApplications}</div>
                  <div className="admin-kpi-sub">Out of {overview.totalApplications} total submitted</div>
                </div>

                <div className="admin-kpi-card">
                  <div className="admin-kpi-top">
                    <span>Active Service Categories</span>
                    <span className="admin-status navy">Sri Lanka</span>
                  </div>
                  <div className="admin-kpi-value">{categories.filter((c) => c.active).length}</div>
                  <div className="admin-kpi-sub">Across {locations.filter((l) => l.active).length} Provinces</div>
                </div>
              </div>

              <section className="admin-card">
                <div className="admin-card-head">
                  <div>
                    <h2>Registered Technicians by Service Category</h2>
                    <p>
                      Verified technicians currently registered under each service category across Sri Lanka
                    </p>
                  </div>
                  <span className="admin-status green">
                    {overview.totalTechnicians} Verified Partner{overview.totalTechnicians === 1 ? '' : 's'}
                  </span>
                </div>

                <div className="admin-cat-icons-grid">
                  {SERVICES.map((service) => {
                    const count = approvedTechCountsByCategory[service.name] || 0
                    return (
                      <button
                        key={service.id}
                        type="button"
                        className={`admin-cat-icon-card ${count > 0 ? 'has-techs' : ''}`}
                        onClick={() => {
                          setTechCategoryFilter(service.name)
                          navigateTo('people', 'sub-technicians')
                        }}
                        title={`View ${service.name} technicians`}
                      >
                        <div className="admin-cat-icon-box">
                          <img src={service.icon} alt={service.name} />
                        </div>
                        <span className="admin-cat-icon-name">{service.name}</span>
                        <span className={`admin-cat-count-pill ${count > 0 ? 'active' : ''}`}>
                          {count} {count === 1 ? 'Technician' : 'Technicians'}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </section>

              <div className="admin-two-col">
                <section className="admin-card">
                  <div className="admin-card-head">
                    <div>
                      <h2>Recent Technician Applications</h2>
                      <p>Review new partner onboarding submissions across Sri Lanka</p>
                    </div>
                    <button
                      type="button"
                      className="admin-btn-primary"
                      onClick={() => navigateTo('people', 'sub-applications')}
                    >
                      Manage All
                    </button>
                  </div>
                  <div className="admin-table-wrap">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Applicant / Business</th>
                          <th>Location</th>
                          <th>Status</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {overview.recentApplications.length === 0 ? (
                          <tr>
                            <td colSpan="4" className="admin-empty">
                              No technician applications submitted yet.
                            </td>
                          </tr>
                        ) : (
                          overview.recentApplications.map((app) => (
                            <tr key={app.id}>
                              <td>
                                <span className="admin-cell-main">
                                  {app.businessName}
                                  {app.status === 'APPROVED' && <VerifiedBadge size={15} />}
                                </span>
                                <span className="admin-cell-sub">{app.fullName}</span>
                              </td>
                              <td>
                                {app.district}, {app.province}
                              </td>
                              <td>
                                <span className={`admin-status ${app.status.toLowerCase()}`}>
                                  {app.status}
                                </span>
                              </td>
                              <td>
                                <button
                                  type="button"
                                  className="admin-btn-ghost"
                                  onClick={() => setSelectedApp(app)}
                                >
                                  Inspect
                                </button>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </section>

                <section className="admin-card">
                  <div className="admin-card-head">
                    <div>
                      <h2>Recent Signups</h2>
                      <p>Latest accounts created on FixLanka</p>
                    </div>
                    <button
                      type="button"
                      className="admin-btn-ghost"
                      onClick={() => navigateTo('people', 'sub-users')}
                    >
                      View Users
                    </button>
                  </div>
                  <div className="admin-table-wrap">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>User</th>
                          <th>Role</th>
                          <th>Joined</th>
                        </tr>
                      </thead>
                      <tbody>
                        {overview.recentUsers.map((u) => (
                          <tr key={u.id}>
                            <td>
                              <div className="admin-user-cell">
                                {u.avatarUrl ? (
                                  <img src={u.avatarUrl} alt={u.fullName} />
                                ) : (
                                  <div className="admin-user-mini-avatar">
                                    {u.fullName?.charAt(0)?.toUpperCase()}
                                  </div>
                                )}
                                <div>
                                  <span className="admin-cell-main">
                                    {u.fullName}
                                    {u.role === 'TECHNICIAN' && <VerifiedBadge size={15} />}
                                  </span>
                                  <span className="admin-cell-sub">{u.email}</span>
                                </div>
                              </div>
                            </td>
                            <td>
                              <span
                                className={`admin-status ${
                                  u.role === 'ADMIN' ? 'amber' : u.role === 'TECHNICIAN' ? 'green' : 'blue'
                                }`}
                              >
                                {u.role}
                              </span>
                            </td>
                            <td>{formatDateTime(u.createdAt)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              </div>

              <section className="admin-card">
                <div className="admin-card-head">
                  <div>
                    <h2>Customer Technician Picks &amp; Purchases ({filteredAdminJobs.length})</h2>
                    <p>
                      Every customer request and technician booking recorded separately (Customer &rarr; Hired Technician)
                    </p>
                  </div>
                  <div className="admin-chip-tabs">
                    <span className="admin-status blue">Live DB Records</span>
                    <button
                      type="button"
                      className="admin-btn-ghost"
                      onClick={() => navigateTo('marketplace', 'sub-requests')}
                    >
                      Open Marketplace Ops
                    </button>
                  </div>
                </div>
                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Customer (Buyer)</th>
                        <th>Picked / Hired Technician</th>
                        <th>Service Category</th>
                        <th>Location</th>
                        <th>Status</th>
                        <th>Picked At</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredAdminJobs.length === 0 ? (
                        <tr>
                          <td colSpan="6" className="admin-empty">
                            No customer technician picks recorded yet. When a user picks a technician, the booking record appears here.
                          </td>
                        </tr>
                      ) : (
                        filteredAdminJobs.map((job) => {
                          const hiredTechName = job.technicianName || job.targetTechnicianName
                          const catIcon = SERVICE_ICON_MAP[job.category]
                          return (
                            <tr key={job.id}>
                              <td>
                                <span className="admin-cell-main">{job.customerName || 'Customer'}</span>
                                <span className="admin-cell-sub">
                                  {job.customerEmail || job.customerPhone || 'Registered User'}
                                </span>
                              </td>
                              <td>
                                {hiredTechName ? (
                                  <>
                                    <span className="admin-cell-main">
                                      {hiredTechName}
                                      <VerifiedBadge size={14} />
                                    </span>
                                    <span className="admin-cell-sub">
                                      {job.targetTechnicianEmail ||
                                        (job.technicianName ? 'Accepted Job' : 'Requested Directly')}
                                    </span>
                                  </>
                                ) : (
                                  <span className="admin-cell-sub">Open Broadcast Request</span>
                                )}
                              </td>
                              <td>
                                <div className="admin-cat-inline">
                                  {catIcon && <img src={catIcon} alt="" />}
                                  <span>{job.category}</span>
                                </div>
                              </td>
                              <td>
                                {job.town ? `${job.town}, ` : ''}
                                {job.district}
                              </td>
                              <td>
                                <span className={`admin-status ${getJobStatusColor(job.status)}`}>
                                  {job.status}
                                </span>
                              </td>
                              <td>{formatDateTime(job.createdAt)}</td>
                            </tr>
                          )
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}

          {/* 02. PEOPLE MANAGEMENT - TECHNICIAN APPLICATIONS (FIRST) */}
          {activePage === 'people' && (
            <section id="sub-applications" className="admin-card admin-anchor-section">
              <div className="admin-card-head">
                <div>
                  <h2>Technician Onboarding Applications ({filteredApps.length})</h2>
                  <p>Inspect NIC documents, experience &amp; approve verified partners</p>
                </div>
                <div className="admin-chip-tabs">
                  {['ALL', 'PENDING', 'APPROVED', 'REJECTED'].map((s) => (
                    <button
                      key={s}
                      type="button"
                      className={`admin-chip-tab ${appStatusFilter === s ? 'active' : ''}`}
                      onClick={() => setAppStatusFilter(s)}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Applicant</th>
                      <th>Business &amp; Skills</th>
                      <th>Categories</th>
                      <th>Location</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredApps.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="admin-empty">
                          No applications match this filter.
                        </td>
                      </tr>
                    ) : (
                      filteredApps.map((app) => (
                        <tr key={app.id}>
                          <td>
                            <span className="admin-cell-main">
                              {app.fullName}
                              {app.status === 'APPROVED' && <VerifiedBadge size={15} />}
                            </span>
                            <span className="admin-cell-sub">
                              {app.mobileNumber} • NIC: {app.nicNumber}
                            </span>
                          </td>
                          <td>
                            <span className="admin-cell-main">{app.businessName}</span>
                            <span className="admin-cell-sub">{app.experienceYears} years experience</span>
                          </td>
                          <td>{app.serviceCategories?.join(', ')}</td>
                          <td>
                            {app.district}, {app.province}
                          </td>
                          <td>
                            <span className={`admin-status ${app.status.toLowerCase()}`}>{app.status}</span>
                          </td>
                          <td>
                            <div className="admin-action-row">
                              <button
                                type="button"
                                className="admin-btn-ghost"
                                onClick={() => setSelectedApp(app)}
                              >
                                View
                              </button>
                              {app.status !== 'APPROVED' && (
                                <button
                                  type="button"
                                  className="admin-btn-approve"
                                  onClick={() => handleApplicationDecision(app.id, 'APPROVED')}
                                >
                                  Approve
                                </button>
                              )}
                              {app.status !== 'REJECTED' && (
                                <button
                                  type="button"
                                  className="admin-btn-reject"
                                  onClick={() => handleApplicationDecision(app.id, 'REJECTED')}
                                >
                                  Reject
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* 02. PEOPLE MANAGEMENT - TECHNICIAN MANAGEMENT */}
          {activePage === 'people' && (
            <section id="sub-technicians" className="admin-card admin-anchor-section">
              <div className="admin-card-head">
                <div>
                  <h2>Approved Technicians ({approvedTechnicians.length})</h2>
                  <p>Verified professionals active across Sri Lankan districts</p>
                </div>
                <div className="admin-chip-tabs">
                  {techCategoryFilter !== 'ALL' && (
                    <button
                      type="button"
                      className="admin-chip-tab active"
                      onClick={() => setTechCategoryFilter('ALL')}
                    >
                      {techCategoryFilter} &times;
                    </button>
                  )}
                  <button
                    type="button"
                    className="admin-btn-primary"
                    onClick={() => scrollToSubSection('sub-applications')}
                  >
                    Review Pending Applications
                  </button>
                </div>
              </div>
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Technician / Business</th>
                      <th>Categories</th>
                      <th>Service District</th>
                      <th>Experience</th>
                      <th>Availability</th>
                      <th>Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    {approvedTechnicians.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="admin-empty">
                          No approved technicians yet. Approve pending submissions in Technician Applications.
                        </td>
                      </tr>
                    ) : (
                      approvedTechnicians.map((tech) => (
                        <tr key={tech.id}>
                          <td>
                            <span className="admin-cell-main">
                              {tech.businessName}
                              <VerifiedBadge size={15} />
                            </span>
                            <span className="admin-cell-sub">
                              {tech.fullName} • {tech.mobileNumber}
                            </span>
                          </td>
                          <td>{tech.serviceCategories?.join(', ')}</td>
                          <td>
                            {tech.city ? `${tech.city}, ` : ''}
                            {tech.district}
                          </td>
                          <td>{tech.experienceYears} yrs</td>
                          <td>{tech.availability}</td>
                          <td>
                            <button
                              type="button"
                              className="admin-btn-ghost"
                              onClick={() => setSelectedApp(tech)}
                            >
                              Profile
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* 02. PEOPLE MANAGEMENT - USER MANAGEMENT */}
          {activePage === 'people' && (
            <section id="sub-users" className="admin-card admin-anchor-section">
              <div className="admin-card-head">
                <div>
                  <h2>All Registered Accounts ({filteredUsers.length})</h2>
                  <p>Manage customer, technician, and administrator roles</p>
                </div>
                <div className="admin-chip-tabs">
                  {['ALL', 'USER', 'TECHNICIAN', 'ADMIN'].map((r) => (
                    <button
                      key={r}
                      type="button"
                      className={`admin-chip-tab ${roleFilter === r ? 'active' : ''}`}
                      onClick={() => setRoleFilter(r)}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>User</th>
                      <th>Mobile</th>
                      <th>Location</th>
                      <th>Provider</th>
                      <th>Role</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((u) => (
                      <tr key={u.id}>
                        <td>
                          <div className="admin-user-cell">
                            {u.avatarUrl ? (
                              <img src={u.avatarUrl} alt={u.fullName} />
                            ) : (
                              <div className="admin-user-mini-avatar">
                                {u.fullName?.charAt(0)?.toUpperCase()}
                              </div>
                            )}
                            <div>
                              <span className="admin-cell-main">
                                {u.fullName}
                                {u.role === 'TECHNICIAN' && <VerifiedBadge size={15} />}
                              </span>
                              <span className="admin-cell-sub">{u.email}</span>
                            </div>
                          </div>
                        </td>
                        <td>{u.mobileNumber || '—'}</td>
                        <td>{u.district ? `${u.district}, ${u.province}` : '—'}</td>
                        <td>
                          <span className="admin-status blue">{u.provider}</span>
                        </td>
                        <td>
                          <select
                            className="admin-select"
                            value={u.role}
                            onChange={(e) => handleRoleChange(u.id, e.target.value)}
                          >
                            <option value="USER">USER</option>
                            <option value="TECHNICIAN">TECHNICIAN</option>
                            <option value="ADMIN">ADMIN</option>
                          </select>
                        </td>
                        <td>
                          {u.role !== 'ADMIN' ? (
                            <button
                              type="button"
                              className="admin-btn-reject"
                              onClick={() => handleDeleteUser(u)}
                            >
                              Delete
                            </button>
                          ) : (
                            <span className="admin-cell-sub">Protected</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* 03. SERVICE MANAGEMENT - CATEGORIES */}
          {activePage === 'services' && (
            <section id="sub-categories" className="admin-card admin-anchor-section">
              <div className="admin-card-head">
                <div>
                  <h2>Service Categories &amp; Subcategories ({categories.length})</h2>
                  <p>Toggle category availability and add specialized sub-services</p>
                </div>
              </div>
              <div className="admin-card-grid">
                {categories.map((cat) => (
                  <div key={cat.id} className="admin-mini-card">
                    <div className="admin-card-head">
                      <strong>{cat.name}</strong>
                      <button
                        type="button"
                        className={`admin-status ${cat.active ? 'green' : 'red'}`}
                        style={{ border: 'none', cursor: 'pointer' }}
                        onClick={() => {
                          setCategories((prev) =>
                            prev.map((c) => (c.id === cat.id ? { ...c, active: !c.active } : c))
                          )
                          recordAdminLog('TOGGLE_CATEGORY', cat.name, `Set active = ${!cat.active}`)
                        }}
                      >
                        {cat.active ? 'Active' : 'Disabled'}
                      </button>
                    </div>
                    <div className="admin-tag-wrap">
                      {cat.subs.map((sub) => (
                        <span key={sub} className="admin-tag">
                          {sub}
                        </span>
                      ))}
                    </div>
                    <div className="admin-action-row">
                      <input
                        className="admin-select"
                        style={{ flex: 1 }}
                        placeholder="Add subcategory..."
                        value={newSubInputs[cat.id] || ''}
                        onChange={(e) =>
                          setNewSubInputs((prev) => ({ ...prev, [cat.id]: e.target.value }))
                        }
                      />
                      <button
                        type="button"
                        className="admin-btn-primary"
                        onClick={() => {
                          const val = (newSubInputs[cat.id] || '').trim()
                          if (!val) return
                          setCategories((prev) =>
                            prev.map((c) =>
                              c.id === cat.id ? { ...c, subs: [...c.subs, val] } : c
                            )
                          )
                          setNewSubInputs((prev) => ({ ...prev, [cat.id]: '' }))
                          recordAdminLog('ADD_SUBCATEGORY', `${cat.name} -> ${val}`, 'Added subcategory')
                        }}
                      >
                        Add
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 03. SERVICE MANAGEMENT - LOCATIONS */}
          {activePage === 'services' && (
            <section id="sub-locations" className="admin-card admin-anchor-section">
              <div className="admin-card-head">
                <div>
                  <h2>Sri Lanka Service Locations (9 Provinces / 25 Districts)</h2>
                  <p>Enable or pause coverage zones across the island</p>
                </div>
              </div>
              <div className="admin-card-grid">
                {locations.map((loc) => (
                  <div key={loc.province} className="admin-mini-card">
                    <div className="admin-card-head">
                      <strong>{loc.province} Province</strong>
                      <button
                        type="button"
                        className={`admin-status ${loc.active ? 'green' : 'red'}`}
                        style={{ border: 'none', cursor: 'pointer' }}
                        onClick={() => {
                          setLocations((prev) =>
                            prev.map((l) =>
                              l.province === loc.province ? { ...l, active: !l.active } : l
                            )
                          )
                          recordAdminLog(
                            'TOGGLE_PROVINCE',
                            loc.province,
                            `Set coverage = ${!loc.active}`
                          )
                        }}
                      >
                        {loc.active ? 'Active' : 'Paused'}
                      </button>
                    </div>
                    <div className="admin-tag-wrap">
                      {loc.districts.map((d) => (
                        <span key={d} className="admin-tag">
                          {d}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 04. MARKETPLACE OPERATIONS - SERVICE REQUESTS (LIVE DB) */}
          {activePage === 'marketplace' && (
            <section id="sub-requests" className="admin-card admin-anchor-section">
              <div className="admin-card-head">
                <div>
                  <h2>Service Requests &amp; Customer Picks ({filteredAdminJobs.length})</h2>
                  <p>Live customer job requests and direct technician hires from PostgreSQL</p>
                </div>
                <button type="button" className="admin-btn-ghost" onClick={loadAllAdminData}>
                  Refresh Live Records
                </button>
              </div>
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Request</th>
                      <th>Customer (Buyer)</th>
                      <th>Picked Technician</th>
                      <th>Category</th>
                      <th>Location</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAdminJobs.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="admin-empty">
                          No live customer service requests recorded yet.
                        </td>
                      </tr>
                    ) : (
                      filteredAdminJobs.map((job) => {
                        const catIcon = SERVICE_ICON_MAP[job.category]
                        const techDisplay = job.technicianName || job.targetTechnicianName
                        return (
                          <tr key={job.id}>
                            <td>
                              <span className="admin-cell-main">#{job.id} • {job.title}</span>
                              <span className="admin-cell-sub">{formatDateTime(job.createdAt)}</span>
                            </td>
                            <td>
                              <span className="admin-cell-main">{job.customerName || 'Customer'}</span>
                              <span className="admin-cell-sub">
                                {job.customerEmail || job.customerPhone || '—'}
                              </span>
                            </td>
                            <td>
                              {techDisplay ? (
                                <span className="admin-cell-main">
                                  {techDisplay}
                                  <VerifiedBadge size={14} />
                                </span>
                              ) : (
                                <span className="admin-cell-sub">Open Broadcast</span>
                              )}
                            </td>
                            <td>
                              <div className="admin-cat-inline">
                                {catIcon && <img src={catIcon} alt="" />}
                                <span>{job.category}</span>
                              </div>
                            </td>
                            <td>
                              {job.town ? `${job.town}, ` : ''}
                              {job.district}
                            </td>
                            <td>
                              <span className={`admin-status ${getJobStatusColor(job.status)}`}>
                                {job.status}
                              </span>
                            </td>
                          </tr>
                        )
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* 04. MARKETPLACE OPERATIONS - QUOTES */}
          {activePage === 'marketplace' && (
            <section id="sub-quotes" className="admin-card admin-anchor-section">
              <div className="admin-card-head">
                <div>
                  <h2>Quotes Management ({quotes.length})</h2>
                  <p>Review technician price estimates sent to customers</p>
                </div>
              </div>
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Quote ID</th>
                      <th>Request</th>
                      <th>Technician</th>
                      <th>Estimate</th>
                      <th>ETA</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {quotes.map((qt) => (
                      <tr key={qt.id}>
                        <td><strong>{qt.id}</strong></td>
                        <td>{qt.requestId}</td>
                        <td>{qt.technician}</td>
                        <td>{qt.amount}</td>
                        <td>{qt.eta}</td>
                        <td>
                          <select
                            className="admin-select"
                            value={qt.status}
                            onChange={(e) =>
                              setQuotes((prev) =>
                                prev.map((x) =>
                                  x.id === qt.id ? { ...x, status: e.target.value } : x
                                )
                              )
                            }
                          >
                            <option value="Pending">Pending</option>
                            <option value="Accepted">Accepted</option>
                            <option value="Flagged">Flagged</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* 04. MARKETPLACE OPERATIONS - BOOKINGS (LIVE HIRE HISTORY) */}
          {activePage === 'marketplace' && (
            <section id="sub-bookings" className="admin-card admin-anchor-section">
              <div className="admin-card-head">
                <div>
                  <h2>Booking Management ({filteredAdminJobs.filter((j) => j.targetTechnicianName || j.technicianName).length})</h2>
                  <p>Track direct technician hires, customer pickups, and job completions</p>
                </div>
              </div>
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Booking</th>
                      <th>Customer (Buyer)</th>
                      <th>Technician</th>
                      <th>District</th>
                      <th>Accepted / Created</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAdminJobs.filter((j) => j.targetTechnicianName || j.technicianName).length === 0 ? (
                      <tr>
                        <td colSpan="6" className="admin-empty">
                          No technician hire bookings recorded yet.
                        </td>
                      </tr>
                    ) : (
                      filteredAdminJobs
                        .filter((j) => j.targetTechnicianName || j.technicianName)
                        .map((job) => (
                          <tr key={`bk-${job.id}`}>
                            <td>
                              <span className="admin-cell-main">BK-{job.id}</span>
                              <span className="admin-cell-sub">{job.category}</span>
                            </td>
                            <td>
                              <span className="admin-cell-main">{job.customerName}</span>
                              <span className="admin-cell-sub">{job.customerEmail || job.customerPhone}</span>
                            </td>
                            <td>
                              <span className="admin-cell-main">
                                {job.technicianName || job.targetTechnicianName}
                                <VerifiedBadge size={14} />
                              </span>
                              <span className="admin-cell-sub">{job.targetTechnicianEmail || '—'}</span>
                            </td>
                            <td>
                              {job.town ? `${job.town}, ` : ''}
                              {job.district}
                            </td>
                            <td>{formatDateTime(job.acceptedAt || job.createdAt)}</td>
                            <td>
                              <span className={`admin-status ${getJobStatusColor(job.status)}`}>
                                {job.status}
                              </span>
                            </td>
                          </tr>
                        ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* 05. TRUST & COMMUNICATION - REVIEWS */}
          {activePage === 'trust' && (
            <section id="sub-reviews" className="admin-card admin-anchor-section">
              <div className="admin-card-head">
                <div>
                  <h2>Reviews &amp; Ratings ({reviews.length})</h2>
                  <p>Moderate customer feedback and quality ratings</p>
                </div>
              </div>
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Customer</th>
                      <th>Technician</th>
                      <th>Rating</th>
                      <th>Feedback</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reviews.map((rv) => (
                      <tr key={rv.id}>
                        <td>{rv.customer}</td>
                        <td>{rv.technician}</td>
                        <td>{'★'.repeat(rv.rating)}{'☆'.repeat(5 - rv.rating)}</td>
                        <td>{rv.comment}</td>
                        <td>
                          <button
                            type="button"
                            className={`admin-status ${rv.status === 'Published' ? 'green' : 'red'}`}
                            style={{ border: 'none', cursor: 'pointer' }}
                            onClick={() =>
                              setReviews((prev) =>
                                prev.map((item) =>
                                  item.id === rv.id
                                    ? {
                                        ...item,
                                        status: item.status === 'Published' ? 'Flagged' : 'Published',
                                      }
                                    : item
                                )
                              )
                            }
                          >
                            {rv.status}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* 05. TRUST & COMMUNICATION - DISPUTES */}
          {activePage === 'trust' && (
            <section id="sub-disputes" className="admin-card admin-anchor-section">
              <div className="admin-card-head">
                <div>
                  <h2>Complaints &amp; Disputes ({disputes.length})</h2>
                  <p>Resolve service escalations between customers and technicians</p>
                </div>
              </div>
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Dispute ID</th>
                      <th>Customer &amp; Technician</th>
                      <th>Issue Summary</th>
                      <th>Severity</th>
                      <th>Resolution</th>
                    </tr>
                  </thead>
                  <tbody>
                    {disputes.map((dsp) => (
                      <tr key={dsp.id}>
                        <td>
                          <span className="admin-cell-main">{dsp.id}</span>
                          <span className="admin-cell-sub">{dsp.bookingId}</span>
                        </td>
                        <td>
                          <span className="admin-cell-main">{dsp.customer}</span>
                          <span className="admin-cell-sub">vs {dsp.technician}</span>
                        </td>
                        <td>{dsp.issue}</td>
                        <td>
                          <span className={`admin-status ${dsp.severity === 'Medium' ? 'amber' : 'blue'}`}>
                            {dsp.severity}
                          </span>
                        </td>
                        <td>
                          <select
                            className="admin-select"
                            value={dsp.status}
                            onChange={(e) => {
                              const next = e.target.value
                              setDisputes((prev) =>
                                prev.map((d) => (d.id === dsp.id ? { ...d, status: next } : d))
                              )
                              recordAdminLog('DISPUTE_UPDATE', dsp.id, `Updated dispute status to ${next}`)
                            }}
                          >
                            <option value="Open">Open</option>
                            <option value="Under Review">Under Review</option>
                            <option value="Resolved">Resolved</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* 05. TRUST & COMMUNICATION - NOTIFICATIONS */}
          {activePage === 'trust' && (
            <div id="sub-notifications" className="admin-two-col admin-anchor-section">
              <section className="admin-card">
                <div className="admin-card-head">
                  <div>
                    <h2>Send Platform Broadcast</h2>
                    <p>Push announcements to FixLanka customers or technicians</p>
                  </div>
                </div>
                <form
                  className="admin-form-grid"
                  onSubmit={(e) => {
                    e.preventDefault()
                    if (!notifDraft.title.trim() || !notifDraft.message.trim()) return
                    const entry = {
                      id: Date.now(),
                      audience: notifDraft.audience,
                      title: notifDraft.title.trim(),
                      sentAt: 'Just now',
                    }
                    setSentNotifs((prev) => [entry, ...prev])
                    recordAdminLog('SEND_NOTIFICATION', notifDraft.audience, notifDraft.title.trim())
                    setNotifDraft({ audience: 'All Users', title: '', message: '' })
                    showNotice('success', 'Broadcast notification queued and logged.')
                  }}
                >
                  <div className="admin-field full">
                    <label>Target Audience</label>
                    <select
                      value={notifDraft.audience}
                      onChange={(e) => setNotifDraft((p) => ({ ...p, audience: e.target.value }))}
                    >
                      <option>All Users</option>
                      <option>Verified Technicians</option>
                      <option>Pending Technicians</option>
                      <option>Customers Only</option>
                    </select>
                  </div>
                  <div className="admin-field full">
                    <label>Notification Title</label>
                    <input
                      placeholder="e.g., New Monsoon Safety Checklist"
                      value={notifDraft.title}
                      onChange={(e) => setNotifDraft((p) => ({ ...p, title: e.target.value }))}
                    />
                  </div>
                  <div className="admin-field full">
                    <label>Message</label>
                    <textarea
                      rows="3"
                      placeholder="Write notification message..."
                      value={notifDraft.message}
                      onChange={(e) => setNotifDraft((p) => ({ ...p, message: e.target.value }))}
                    />
                  </div>
                  <div className="admin-field full">
                    <button type="submit" className="admin-btn-primary">
                      Send Broadcast
                    </button>
                  </div>
                </form>
              </section>

              <section className="admin-card">
                <div className="admin-card-head">
                  <div>
                    <h2>Sent Notifications</h2>
                    <p>Recent platform alerts</p>
                  </div>
                </div>
                <div className="admin-bar-list">
                  {sentNotifs.map((n) => (
                    <div key={n.id} className="admin-mini-card">
                      <strong>{n.title}</strong>
                      <span className="admin-cell-sub">
                        {n.audience} • {n.sentAt}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}

          {/* 06. REPORTS & ANALYTICS */}
          {activePage === 'reports' && overview && (
            <>
              <div className="admin-card">
                <div className="admin-card-head">
                  <div>
                    <h2>Reports &amp; CSV Exports</h2>
                    <p>Download live PostgreSQL user and technician datasets</p>
                  </div>
                  <div className="admin-action-row">
                    <button
                      type="button"
                      className="admin-btn-primary"
                      onClick={() => handleExportCsv('users')}
                    >
                      Export Users CSV
                    </button>
                    <button
                      type="button"
                      className="admin-btn-ghost"
                      onClick={() => handleExportCsv('applications')}
                    >
                      Export Applications CSV
                    </button>
                  </div>
                </div>
              </div>

              <section className="admin-card">
                <div className="admin-card-head">
                  <div>
                    <h2>Registered Technicians by Service Category</h2>
                    <p>
                      Verified technicians currently registered under each service category across Sri Lanka
                    </p>
                  </div>
                  <span className="admin-status green">
                    {overview.totalTechnicians} Verified Partner{overview.totalTechnicians === 1 ? '' : 's'}
                  </span>
                </div>

                <div className="admin-cat-icons-grid">
                  {SERVICES.map((service) => {
                    const count = approvedTechCountsByCategory[service.name] || 0
                    return (
                      <button
                        key={service.id}
                        type="button"
                        className={`admin-cat-icon-card ${count > 0 ? 'has-techs' : ''}`}
                        onClick={() => {
                          setTechCategoryFilter(service.name)
                          navigateTo('people', 'sub-technicians')
                        }}
                        title={`View ${service.name} technicians`}
                      >
                        <div className="admin-cat-icon-box">
                          <img src={service.icon} alt={service.name} />
                        </div>
                        <span className="admin-cat-icon-name">{service.name}</span>
                        <span className={`admin-cat-count-pill ${count > 0 ? 'active' : ''}`}>
                          {count} {count === 1 ? 'Technician' : 'Technicians'}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </section>

              <div className="admin-two-col">
                <section className="admin-card">
                  <div className="admin-card-head">
                    <div>
                      <h3>Applications by Service Category</h3>
                      <p>Live distribution across submitted applications</p>
                    </div>
                  </div>
                  <div className="admin-bar-list">
                    {Object.entries(overview.categoryCounts || {}).length === 0 ? (
                      <p className="admin-empty">No category data available yet.</p>
                    ) : (
                      Object.entries(overview.categoryCounts).map(([cat, count]) => (
                        <div key={cat} className="admin-bar-item">
                          <div className="admin-bar-meta">
                            <span>{cat}</span>
                            <span>{count}</span>
                          </div>
                          <div className="admin-bar-track">
                            <div
                              className="admin-bar-fill"
                              style={{
                                width: `${Math.min(
                                  100,
                                  Math.round((count / Math.max(1, overview.totalApplications)) * 100)
                                )}%`,
                              }}
                            />
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </section>

                <section className="admin-card">
                  <div className="admin-card-head">
                    <div>
                      <h3>Province Coverage</h3>
                      <p>Technician applications by Sri Lankan province</p>
                    </div>
                  </div>
                  <div className="admin-bar-list">
                    {Object.entries(overview.provinceCounts || {}).length === 0 ? (
                      <p className="admin-empty">No province data available yet.</p>
                    ) : (
                      Object.entries(overview.provinceCounts).map(([prov, count]) => (
                        <div key={prov} className="admin-bar-item">
                          <div className="admin-bar-meta">
                            <span>{prov}</span>
                            <span>{count}</span>
                          </div>
                          <div className="admin-bar-track">
                            <div
                              className="admin-bar-fill"
                              style={{
                                width: `${Math.min(
                                  100,
                                  Math.round((count / Math.max(1, overview.totalApplications)) * 100)
                                )}%`,
                              }}
                            />
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </section>
              </div>
            </>
          )}

          {/* 07. ADMINISTRATION - ROLES & PERMISSIONS */}
          {activePage === 'admin' && (
            <section id="sub-roles" className="admin-card admin-anchor-section">
              <div className="admin-card-head">
                <div>
                  <h2>Admin Roles &amp; Permissions</h2>
                  <p>Access boundaries enforced across FixLanka Admin</p>
                </div>
              </div>
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Role Tier</th>
                      <th>Access Key</th>
                      <th>Permitted Responsibilities</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ROLE_MATRIX.map((r) => (
                      <tr key={r.role}>
                        <td><strong>{r.role}</strong></td>
                        <td><span className="admin-status navy">{r.access}</span></td>
                        <td>{r.scope}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* 07. ADMINISTRATION - ACTIVITY LOGS */}
          {activePage === 'admin' && (
            <section id="sub-logs" className="admin-card admin-anchor-section">
              <div className="admin-card-head">
                <div>
                  <h2>Admin Activity Logs ({logs.length})</h2>
                  <p>Persisted audit trail stored in PostgreSQL</p>
                </div>
                <button type="button" className="admin-btn-ghost" onClick={loadAllAdminData}>
                  Refresh Logs
                </button>
              </div>
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Timestamp</th>
                      <th>Admin</th>
                      <th>Action</th>
                      <th>Target</th>
                      <th>Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    {logs.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="admin-empty">
                          No admin actions recorded yet. Approve an application or update a role to create audit logs.
                        </td>
                      </tr>
                    ) : (
                      logs.map((entry) => (
                        <tr key={entry.id}>
                          <td>{formatDateTime(entry.createdAt)}</td>
                          <td>{entry.actorEmail}</td>
                          <td><span className="admin-status blue">{entry.action}</span></td>
                          <td><strong>{entry.targetSummary}</strong></td>
                          <td>{entry.details}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* 07. ADMINISTRATION - SYSTEM SETTINGS */}
          {activePage === 'admin' && (
            <section id="sub-settings" className="admin-card admin-anchor-section">
              <div className="admin-card-head">
                <div>
                  <h2>System Settings</h2>
                  <p>Configure FixLanka platform rules, commission, and hotline contact</p>
                </div>
              </div>
              <form
                className="admin-form-grid"
                onSubmit={(e) => {
                  e.preventDefault()
                  recordAdminLog(
                    'UPDATE_SETTINGS',
                    systemSettings.platformName,
                    `Commission ${systemSettings.commissionRate}%, Hotline ${systemSettings.hotlineNumber}`
                  )
                  showNotice('success', 'System settings saved and logged to Activity Logs.')
                }}
              >
                <div className="admin-field">
                  <label>Platform Name</label>
                  <input
                    value={systemSettings.platformName}
                    onChange={(e) =>
                      setSystemSettings((p) => ({ ...p, platformName: e.target.value }))
                    }
                  />
                </div>
                <div className="admin-field">
                  <label>Platform Commission (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="35"
                    value={systemSettings.commissionRate}
                    onChange={(e) =>
                      setSystemSettings((p) => ({ ...p, commissionRate: e.target.value }))
                    }
                  />
                </div>
                <div className="admin-field">
                  <label>24/7 Hotline Number</label>
                  <input
                    value={systemSettings.hotlineNumber}
                    onChange={(e) =>
                      setSystemSettings((p) => ({ ...p, hotlineNumber: e.target.value }))
                    }
                  />
                </div>
                <div className="admin-field">
                  <label>Support Email</label>
                  <input
                    type="email"
                    value={systemSettings.supportEmail}
                    onChange={(e) =>
                      setSystemSettings((p) => ({ ...p, supportEmail: e.target.value }))
                    }
                  />
                </div>
                <div className="admin-field full">
                  <button type="submit" className="admin-btn-primary">
                    Save System Settings
                  </button>
                </div>
              </form>
            </section>
          )}
        </main>
      </div>

      {/* Technician Application Detail Modal */}
      {selectedApp && (
        <div
          className="admin-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedApp(null)}
        >
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-card-head">
              <div>
                <h2>{selectedApp.businessName}</h2>
                <p>
                  Submitted by {selectedApp.fullName} ({selectedApp.email})
                </p>
              </div>
              <button
                type="button"
                className="admin-btn-ghost"
                onClick={() => setSelectedApp(null)}
              >
                Close
              </button>
            </div>

            <div className="admin-modal-grid">
              <div>
                <strong>Mobile:</strong> {selectedApp.mobileNumber}
              </div>
              <div>
                <strong>NIC:</strong> {selectedApp.nicNumber}
              </div>
              <div>
                <strong>Experience:</strong> {selectedApp.experienceYears} years
              </div>
              <div>
                <strong>Location:</strong> {selectedApp.city ? `${selectedApp.city}, ` : ''}
                {selectedApp.district}, {selectedApp.province}
              </div>
              <div>
                <strong>Availability:</strong> {selectedApp.availability}
              </div>
              <div>
                <strong>Status:</strong>{' '}
                <span className={`admin-status ${selectedApp.status.toLowerCase()}`}>
                  {selectedApp.status}
                </span>
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <strong>Categories:</strong> {selectedApp.serviceCategories?.join(', ')}
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <strong>Skills:</strong> {selectedApp.skills}
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <strong>Description:</strong> {selectedApp.description}
              </div>
            </div>

            {selectedApp.nicDocument && (
              <div>
                <strong>NIC Document:</strong>
                <div style={{ marginTop: 8 }}>
                  {(() => {
                    const doc = parseDocValue(selectedApp.nicDocument)
                    return doc.url.startsWith('data:image/') ? (
                      <img className="admin-doc-preview" src={doc.url} alt={doc.name} />
                    ) : (
                      <span className="admin-tag">{doc.name}</span>
                    )
                  })()}
                </div>
              </div>
            )}

            <div className="admin-action-row" style={{ justifyContent: 'flex-end' }}>
              {selectedApp.status !== 'REJECTED' && (
                <button
                  type="button"
                  className="admin-btn-reject"
                  onClick={() => handleApplicationDecision(selectedApp.id, 'REJECTED')}
                >
                  Reject Application
                </button>
              )}
              {selectedApp.status !== 'APPROVED' && (
                <button
                  type="button"
                  className="admin-btn-approve"
                  onClick={() => handleApplicationDecision(selectedApp.id, 'APPROVED')}
                >
                  Approve Technician
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminDashboard
