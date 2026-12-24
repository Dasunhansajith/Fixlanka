import { useCallback, useEffect, useMemo, useState } from 'react'
import logoWhite from '../assets/fixlanka-logo-white.png'
import { buildDefaultLocationRows, groupLocationsByProvince } from '../constants/locations'
import { normalizeBackendCategories, SERVICES } from '../constants/services'
import { getAuthToken } from '../utils/authStorage'
import { compressSquareIcon } from '../utils/imageUtils'
import VerifiedBadge from './VerifiedBadge'
import {
  ADMIN_NAV_GROUPS,
  ROLE_MATRIX,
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

function toColomboDateKey(iso) {
  if (!iso) return ''
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Colombo',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date(iso))
  } catch {
    return ''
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
  const [categories, setCategories] = useState(SERVICES)
  const [newCatName, setNewCatName] = useState('')
  const [newCatPhoto, setNewCatPhoto] = useState('')
  const [addingCategory, setAddingCategory] = useState(false)
  const [busyCategoryId, setBusyCategoryId] = useState(null)
  const [locations, setLocations] = useState(buildDefaultLocationRows)
  const [busyLocationKey, setBusyLocationKey] = useState(null)
  const [requestSearch, setRequestSearch] = useState('')
  const [requestDate, setRequestDate] = useState('')
  const [bookingSearch, setBookingSearch] = useState('')
  const [bookingDate, setBookingDate] = useState('')
  const [logSearch, setLogSearch] = useState('')
  const [logDate, setLogDate] = useState('')
  const [reviews, setReviews] = useState([])
  const [disputes, setDisputes] = useState([])
  const [notifDraft, setNotifDraft] = useState({ audience: 'All Users', title: '', message: '' })
  const [sendingBroadcast, setSendingBroadcast] = useState(false)
  const [sentNotifs, setSentNotifs] = useState([])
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
      const [ov, usr, apps, jobRows, logRows, catRows, locRows, revRows, dspRows, bcastRows] = await Promise.all([
        apiFetch('/api/admin/overview'),
        apiFetch('/api/admin/users'),
        apiFetch('/api/admin/applications'),
        apiFetch('/api/admin/jobs'),
        apiFetch('/api/admin/logs'),
        apiFetch('/api/admin/categories'),
        apiFetch('/api/admin/locations'),
        apiFetch('/api/admin/reviews'),
        apiFetch('/api/admin/disputes'),
        apiFetch('/api/admin/broadcasts'),
      ])
      setOverview(ov)
      setUsers(usr)
      setApplications(apps)
      setAdminJobs(Array.isArray(jobRows) ? jobRows : [])
      setLogs(logRows)
      if (Array.isArray(catRows)) setCategories(normalizeBackendCategories(catRows))
      if (Array.isArray(locRows) && locRows.length > 0) setLocations(locRows)
      if (Array.isArray(revRows)) setReviews(revRows)
      if (Array.isArray(dspRows)) setDisputes(dspRows)
      if (Array.isArray(bcastRows)) setSentNotifs(bcastRows)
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
      apiFetch('/api/admin/categories'),
      apiFetch('/api/admin/locations'),
      apiFetch('/api/admin/reviews'),
      apiFetch('/api/admin/disputes'),
      apiFetch('/api/admin/broadcasts'),
    ])
      .then(([ov, usr, apps, jobRows, logRows, catRows, locRows, revRows, dspRows, bcastRows]) => {
        if (!active) return
        setOverview(ov)
        setUsers(usr)
        setApplications(apps)
        setAdminJobs(Array.isArray(jobRows) ? jobRows : [])
        setLogs(logRows)
        if (Array.isArray(catRows)) setCategories(normalizeBackendCategories(catRows))
        if (Array.isArray(locRows) && locRows.length > 0) setLocations(locRows)
        if (Array.isArray(revRows)) setReviews(revRows)
        if (Array.isArray(dspRows)) setDisputes(dspRows)
        if (Array.isArray(bcastRows)) setSentNotifs(bcastRows)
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

  const handleNewCategoryPhoto = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (!file.type.startsWith('image/')) {
      showNotice('error', 'Please upload a valid image file for the category icon.')
      return
    }
    try {
      const compressed = await compressSquareIcon(file, 320)
      setNewCatPhoto(compressed)
    } catch {
      showNotice('error', 'Could not read the selected category photo.')
    }
  }

  const handleAddCategory = async (e) => {
    e.preventDefault()
    const trimmed = newCatName.trim()
    if (!trimmed) {
      showNotice('error', 'Please enter a service category name.')
      return
    }
    setAddingCategory(true)
    try {
      const created = await apiFetch('/api/admin/categories', {
        method: 'POST',
        body: JSON.stringify({
          name: trimmed,
          iconData: newCatPhoto || null,
          active: true,
        }),
      })
      setCategories((prev) => [...prev, ...normalizeBackendCategories([created])])
      setNewCatName('')
      setNewCatPhoto('')
      showNotice('success', `Added service category "${created.name}".`)
      await loadAllAdminData()
    } catch (err) {
      showNotice('error', err.message)
    } finally {
      setAddingCategory(false)
    }
  }

  const handleToggleCategoryVisibility = async (cat) => {
    setBusyCategoryId(cat.id)
    try {
      const updated = await apiFetch(`/api/admin/categories/${cat.id}/visibility`, {
        method: 'PATCH',
        body: JSON.stringify({ active: !cat.active }),
      })
      setCategories((prev) =>
        prev.map((c) => (c.id === cat.id ? normalizeBackendCategories([updated])[0] : c))
      )
      showNotice(
        'success',
        `${updated.name} is now ${updated.active ? 'visible to customers' : 'hidden from customers'}.`
      )
    } catch (err) {
      showNotice('error', err.message)
    } finally {
      setBusyCategoryId(null)
    }
  }

  const handleDeleteCategory = async (cat) => {
    if (!window.confirm(`Delete category "${cat.name}" permanently?`)) return
    setBusyCategoryId(cat.id)
    try {
      await apiFetch(`/api/admin/categories/${cat.id}`, { method: 'DELETE' })
      setCategories((prev) => prev.filter((c) => c.id !== cat.id))
      showNotice('success', `Deleted category "${cat.name}".`)
      await loadAllAdminData()
    } catch (err) {
      showNotice('error', err.message)
    } finally {
      setBusyCategoryId(null)
    }
  }

  const categoryIconByName = useMemo(() => {
    const map = { ...SERVICE_ICON_MAP }
    categories.forEach((c) => {
      if (c.icon) map[c.name] = c.icon
    })
    return map
  }, [categories])

  const locationGroups = useMemo(() => groupLocationsByProvince(locations), [locations])
  const activeDistrictCount = useMemo(
    () => locations.filter((l) => l.active).length,
    [locations]
  )
  const activeProvinceCount = useMemo(
    () => locationGroups.filter((g) => g.active).length,
    [locationGroups]
  )

  const handleSetDistrictActive = async (distItem, nextActive) => {
    if (!distItem || typeof distItem.id !== 'number' || distItem.active === nextActive) return
    const key = `dist-${distItem.id}`
    setBusyLocationKey(key)
    try {
      const updated = await apiFetch(`/api/admin/locations/district/${distItem.id}/visibility`, {
        method: 'PATCH',
        body: JSON.stringify({ active: nextActive }),
      })
      setLocations((prev) => prev.map((row) => (row.id === updated.id ? updated : row)))
      showNotice(
        'success',
        `${updated.district} district ${updated.active ? 'activated' : 'deactivated'}.`
      )
    } catch (err) {
      showNotice('error', err.message)
    } finally {
      setBusyLocationKey(null)
    }
  }

  const handleSetProvinceActive = async (locGroup, nextActive) => {
    const key = `prov-${locGroup.province}`
    setBusyLocationKey(key)
    try {
      const updatedRows = await apiFetch('/api/admin/locations/province/visibility', {
        method: 'PATCH',
        body: JSON.stringify({ province: locGroup.province, active: nextActive }),
      })
      const byId = new Map(updatedRows.map((r) => [r.id, r]))
      setLocations((prev) => prev.map((row) => byId.get(row.id) || row))
      showNotice(
        'success',
        `${locGroup.province} Province ${nextActive ? 'activated' : 'deactivated'}.`
      )
    } catch (err) {
      showNotice('error', err.message)
    } finally {
      setBusyLocationKey(null)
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

  const filteredRequests = useMemo(() => {
    const rq = requestSearch.trim().toLowerCase()
    return filteredAdminJobs.filter((job) => {
      if (requestDate && toColomboDateKey(job.createdAt) !== requestDate) return false
      if (!rq) return true
      return (
        `#${job.id}`.includes(rq) ||
        String(job.id).includes(rq) ||
        job.title?.toLowerCase().includes(rq) ||
        job.customerName?.toLowerCase().includes(rq) ||
        job.customerEmail?.toLowerCase().includes(rq) ||
        job.customerPhone?.toLowerCase().includes(rq) ||
        job.targetTechnicianName?.toLowerCase().includes(rq) ||
        job.technicianName?.toLowerCase().includes(rq) ||
        job.category?.toLowerCase().includes(rq) ||
        job.district?.toLowerCase().includes(rq) ||
        job.town?.toLowerCase().includes(rq) ||
        job.status?.toLowerCase().includes(rq)
      )
    })
  }, [filteredAdminJobs, requestSearch, requestDate])

  const filteredBookings = useMemo(() => {
    const bq = bookingSearch.trim().toLowerCase()
    return filteredAdminJobs.filter((job) => {
      if (!job.targetTechnicianName && !job.technicianName) return false
      if (bookingDate && toColomboDateKey(job.acceptedAt || job.createdAt) !== bookingDate) {
        return false
      }
      if (!bq) return true
      return (
        `bk-${job.id}`.includes(bq) ||
        String(job.id).includes(bq) ||
        job.customerName?.toLowerCase().includes(bq) ||
        job.customerEmail?.toLowerCase().includes(bq) ||
        job.customerPhone?.toLowerCase().includes(bq) ||
        job.targetTechnicianName?.toLowerCase().includes(bq) ||
        job.targetTechnicianEmail?.toLowerCase().includes(bq) ||
        job.technicianName?.toLowerCase().includes(bq) ||
        job.category?.toLowerCase().includes(bq) ||
        job.district?.toLowerCase().includes(bq) ||
        job.town?.toLowerCase().includes(bq) ||
        job.status?.toLowerCase().includes(bq)
      )
    })
  }, [filteredAdminJobs, bookingSearch, bookingDate])

  const filteredLogs = useMemo(() => {
    const lq = logSearch.trim().toLowerCase()
    return logs.filter((entry) => {
      if (logDate && toColomboDateKey(entry.createdAt) !== logDate) return false
      if (q && !lq) {
        return (
          entry.actorEmail?.toLowerCase().includes(q) ||
          entry.action?.toLowerCase().includes(q) ||
          entry.targetSummary?.toLowerCase().includes(q) ||
          entry.details?.toLowerCase().includes(q)
        )
      }
      if (!lq) return true
      return (
        entry.actorEmail?.toLowerCase().includes(lq) ||
        entry.action?.toLowerCase().includes(lq) ||
        entry.targetSummary?.toLowerCase().includes(lq) ||
        entry.details?.toLowerCase().includes(lq)
      )
    })
  }, [logs, logSearch, logDate, q])

  const isLogsFiltered = Boolean(logDate || logSearch.trim() || q)
  const visibleLogs = isLogsFiltered ? filteredLogs : filteredLogs.slice(0, 10)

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
                  <div className="admin-kpi-sub">
                    Across {activeProvinceCount} Provinces &bull; {activeDistrictCount}/{locations.length} Districts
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
                  {categories
                    .filter((c) => c.active)
                    .map((service) => {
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
                            {service.icon ? (
                              <img src={service.icon} alt={service.name} />
                            ) : (
                              <span className="admin-cat-fallback-letter">
                                {service.name.charAt(0).toUpperCase()}
                              </span>
                            )}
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
                          const catIcon = categoryIconByName[job.category]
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
                  <h2>Service Categories ({categories.length})</h2>
                  <p>Add categories with custom icons, hide or unhide from customers, or delete categories</p>
                </div>
                <span className="admin-status green">
                  {categories.filter((c) => c.active).length} Visible / {categories.filter((c) => !c.active).length} Hidden
                </span>
              </div>

              <form className="admin-cat-add-bar" onSubmit={handleAddCategory}>
                <label className="admin-cat-upload-box" title="Upload category icon photo">
                  <input
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={handleNewCategoryPhoto}
                  />
                  {newCatPhoto ? (
                    <img src={newCatPhoto} alt="New category preview" className="admin-cat-upload-preview" />
                  ) : (
                    <div className="admin-cat-upload-placeholder">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="3" width="18" height="18" rx="4" />
                        <circle cx="8.5" cy="8.5" r="1.5" />
                        <polyline points="21 15 16 10 5 21" />
                      </svg>
                      <span>Photo</span>
                    </div>
                  )}
                </label>

                <div className="admin-cat-add-fields">
                  <input
                    type="text"
                    className="admin-select admin-cat-name-input"
                    placeholder="Add new category (e.g., Solar Panel Repair)..."
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    maxLength={100}
                  />
                  <div className="admin-action-row">
                    {newCatPhoto && (
                      <button
                        type="button"
                        className="admin-btn-ghost"
                        onClick={() => setNewCatPhoto('')}
                      >
                        Remove Photo
                      </button>
                    )}
                    <button
                      type="submit"
                      className="admin-btn-primary"
                      disabled={addingCategory || !newCatName.trim()}
                    >
                      {addingCategory ? 'Adding...' : 'Add Category'}
                    </button>
                  </div>
                </div>
              </form>

              <div className="admin-cat-manage-grid">
                {categories.map((cat) => {
                  const isBusy = busyCategoryId === cat.id
                  return (
                    <div
                      key={cat.id}
                      className={`admin-cat-manage-card ${cat.active ? '' : 'is-hidden'}`}
                    >
                      <div className="admin-cat-manage-top">
                        <span className={`admin-cat-state-dot ${cat.active ? 'visible' : 'hidden'}`}>
                          {cat.active ? 'Visible' : 'Hidden'}
                        </span>
                        <div className="admin-cat-icon-actions">
                          <button
                            type="button"
                            className={`admin-cat-mini-icon ${cat.active ? '' : 'is-off'}`}
                            disabled={isBusy}
                            onClick={() => handleToggleCategoryVisibility(cat)}
                            title={cat.active ? 'Hide category' : 'Show category'}
                            aria-label={cat.active ? `Hide ${cat.name}` : `Show ${cat.name}`}
                          >
                            {cat.active ? (
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                <circle cx="12" cy="12" r="3" />
                              </svg>
                            ) : (
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                                <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                                <line x1="1" y1="1" x2="23" y2="23" />
                              </svg>
                            )}
                          </button>
                          <button
                            type="button"
                            className="admin-cat-mini-icon danger"
                            disabled={isBusy}
                            onClick={() => handleDeleteCategory(cat)}
                            title="Delete category"
                            aria-label={`Delete ${cat.name}`}
                          >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <polyline points="3 6 5 6 21 6" />
                              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                              <path d="M10 11v6M14 11v6" />
                              <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                            </svg>
                          </button>
                        </div>
                      </div>

                      <div className="admin-cat-manage-tile">
                        {cat.icon ? (
                          <img src={cat.icon} alt={cat.name} />
                        ) : (
                          <span className="admin-cat-fallback-letter">
                            {cat.name.charAt(0).toUpperCase()}
                          </span>
                        )}
                      </div>

                      <strong className="admin-cat-manage-title">{cat.name}</strong>
                    </div>
                  )
                })}
              </div>
            </section>
          )}

          {/* 03. SERVICE MANAGEMENT - LOCATIONS */}
          {activePage === 'services' && (
            <section id="sub-locations" className="admin-card admin-anchor-section">
              <div className="admin-card-head">
                <div>
                  <h2>Sri Lanka Service Locations ({locationGroups.length} Provinces / {locations.length} Districts)</h2>
                  <p>Click any province status or district pill to activate or deactivate service coverage</p>
                </div>
                <span className="admin-status green">
                  {activeDistrictCount} Active / {locations.length - activeDistrictCount} Deactive Districts
                </span>
              </div>
              <div className="admin-card-grid">
                {locationGroups.map((loc) => {
                  const provBusy = busyLocationKey === `prov-${loc.province}`
                  const allActive = loc.activeCount === loc.totalCount
                  const allDeactive = loc.activeCount === 0
                  return (
                    <div key={loc.province} className="admin-mini-card">
                      <div className="admin-card-head">
                        <div>
                          <strong>{loc.province} Province</strong>
                          <span className="admin-loc-subcount">
                            {loc.activeCount}/{loc.totalCount} active
                          </span>
                        </div>
                        <div className="admin-loc-btn-pair">
                          <button
                            type="button"
                            className={`admin-loc-seg-btn ${allActive ? 'on-active' : ''}`}
                            disabled={provBusy || allActive}
                            onClick={() => handleSetProvinceActive(loc, true)}
                          >
                            Active
                          </button>
                          <button
                            type="button"
                            className={`admin-loc-seg-btn ${allDeactive ? 'on-deactive' : ''}`}
                            disabled={provBusy || allDeactive}
                            onClick={() => handleSetProvinceActive(loc, false)}
                          >
                            Deactive
                          </button>
                        </div>
                      </div>
                      <div className="admin-dist-list">
                        {loc.districts.map((d) => {
                          const distBusy = busyLocationKey === `dist-${d.id}`
                          return (
                            <div
                              key={d.id}
                              className={`admin-dist-row ${d.active ? 'active' : 'inactive'}`}
                            >
                              <span className="admin-dist-label">
                                <span className={`admin-dist-dot ${d.active ? 'on' : 'off'}`} />
                                <span>{d.district}</span>
                              </span>
                              <div className="admin-loc-btn-pair">
                                <button
                                  type="button"
                                  disabled={distBusy || provBusy || d.active}
                                  className={`admin-loc-seg-btn ${d.active ? 'on-active' : ''}`}
                                  onClick={() => handleSetDistrictActive(d, true)}
                                >
                                  Active
                                </button>
                                <button
                                  type="button"
                                  disabled={distBusy || provBusy || !d.active}
                                  className={`admin-loc-seg-btn ${!d.active ? 'on-deactive' : ''}`}
                                  onClick={() => handleSetDistrictActive(d, false)}
                                >
                                  Deactive
                                </button>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>
          )}

          {/* 04. MARKETPLACE OPERATIONS - SERVICE REQUESTS (LIVE DB) */}
          {activePage === 'marketplace' && (
            <section id="sub-requests" className="admin-card admin-anchor-section">
              <div className="admin-card-head">
                <div>
                  <h2>Service Requests &amp; Customer Picks ({filteredRequests.length})</h2>
                  <p>Live customer job requests and direct technician hires from PostgreSQL</p>
                </div>
                <button type="button" className="admin-btn-ghost" onClick={loadAllAdminData}>
                  Refresh Live Records
                </button>
              </div>
              <div className="admin-inline-filters">
                <div className="admin-inline-search">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <circle cx="11" cy="11" r="7" />
                    <line x1="16.5" y1="16.5" x2="21" y2="21" />
                  </svg>
                  <input
                    type="search"
                    placeholder="Search request, customer, technician, category..."
                    value={requestSearch}
                    onChange={(e) => setRequestSearch(e.target.value)}
                  />
                </div>
                <input
                  type="date"
                  className="admin-select admin-date-filter"
                  value={requestDate}
                  onChange={(e) => setRequestDate(e.target.value)}
                  aria-label="Filter service requests by date"
                />
                {(requestSearch || requestDate) && (
                  <button
                    type="button"
                    className="admin-btn-ghost"
                    onClick={() => {
                      setRequestSearch('')
                      setRequestDate('')
                    }}
                  >
                    Clear
                  </button>
                )}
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
                    {filteredRequests.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="admin-empty">
                          {requestSearch || requestDate
                            ? 'No service requests match the current search or date filter.'
                            : 'No live customer service requests recorded yet.'}
                        </td>
                      </tr>
                    ) : (
                      filteredRequests.map((job) => {
                        const catIcon = categoryIconByName[job.category]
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

          {/* 04. MARKETPLACE OPERATIONS - BOOKINGS (LIVE HIRE HISTORY) */}
          {activePage === 'marketplace' && (
            <section id="sub-bookings" className="admin-card admin-anchor-section">
              <div className="admin-card-head">
                <div>
                  <h2>Booking Management ({filteredBookings.length})</h2>
                  <p>Track direct technician hires, customer pickups, and job completions</p>
                </div>
              </div>
              <div className="admin-inline-filters">
                <div className="admin-inline-search">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <circle cx="11" cy="11" r="7" />
                    <line x1="16.5" y1="16.5" x2="21" y2="21" />
                  </svg>
                  <input
                    type="search"
                    placeholder="Search booking, customer, technician, district..."
                    value={bookingSearch}
                    onChange={(e) => setBookingSearch(e.target.value)}
                  />
                </div>
                <input
                  type="date"
                  className="admin-select admin-date-filter"
                  value={bookingDate}
                  onChange={(e) => setBookingDate(e.target.value)}
                  aria-label="Filter bookings by date"
                />
                {(bookingSearch || bookingDate) && (
                  <button
                    type="button"
                    className="admin-btn-ghost"
                    onClick={() => {
                      setBookingSearch('')
                      setBookingDate('')
                    }}
                  >
                    Clear
                  </button>
                )}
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
                    {filteredBookings.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="admin-empty">
                          {bookingSearch || bookingDate
                            ? 'No bookings match the current search or date filter.'
                            : 'No technician hire bookings recorded yet.'}
                        </td>
                      </tr>
                    ) : (
                      filteredBookings.map((job) => (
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
                    {reviews.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="admin-empty">
                          No customer reviews submitted yet. Reviews appear here when customers rate completed jobs.
                        </td>
                      </tr>
                    ) : (
                      reviews.map((rv) => (
                        <tr key={rv.id}>
                          <td>{rv.customerName}</td>
                          <td>{rv.technicianName}</td>
                          <td>{'★'.repeat(rv.rating)}{'☆'.repeat(5 - rv.rating)}</td>
                          <td>{rv.comment || '—'}</td>
                          <td>
                            <button
                              type="button"
                              className={`admin-status ${rv.status === 'Published' ? 'green' : 'red'}`}
                              style={{ border: 'none', cursor: 'pointer' }}
                              onClick={async () => {
                                const nextStatus = rv.status === 'Published' ? 'Flagged' : 'Published'
                                try {
                                  const updated = await apiFetch(`/api/admin/reviews/${rv.id}/status`, {
                                    method: 'PATCH',
                                    body: JSON.stringify({ status: nextStatus }),
                                  })
                                  setReviews((prev) =>
                                    prev.map((item) => (item.id === rv.id ? updated : item))
                                  )
                                } catch (err) {
                                  showNotice('error', err.message)
                                }
                              }}
                            >
                              {rv.status}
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
                    {disputes.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="admin-empty">
                          No complaints or disputes submitted yet. Reports submitted via Account &rarr; Help &amp; Support appear here.
                        </td>
                      </tr>
                    ) : (
                      disputes.map((dsp) => (
                        <tr key={dsp.id}>
                          <td>
                            <span className="admin-cell-main">{dsp.code}</span>
                            <span className="admin-cell-sub">{dsp.category || 'General'}</span>
                          </td>
                          <td>
                            <span className="admin-cell-main">{dsp.customerName}</span>
                            <span className="admin-cell-sub">vs {dsp.technicianName}</span>
                          </td>
                          <td>{dsp.issueSummary}</td>
                          <td>
                            <span
                              className={`admin-status ${
                                dsp.severity === 'High'
                                  ? 'red'
                                  : dsp.severity === 'Medium'
                                    ? 'amber'
                                    : 'blue'
                              }`}
                            >
                              {dsp.severity}
                            </span>
                          </td>
                          <td>
                            <select
                              className="admin-select"
                              value={dsp.status}
                              onChange={async (e) => {
                                const next = e.target.value
                                try {
                                  const updated = await apiFetch(
                                    `/api/admin/disputes/${dsp.id}/resolution`,
                                    {
                                      method: 'PATCH',
                                      body: JSON.stringify({ status: next }),
                                    }
                                  )
                                  setDisputes((prev) =>
                                    prev.map((d) => (d.id === dsp.id ? updated : d))
                                  )
                                  showNotice('success', `Updated ${dsp.code} resolution to ${next}.`)
                                } catch (err) {
                                  showNotice('error', err.message)
                                }
                              }}
                            >
                              <option value="Open">Open</option>
                              <option value="Under Review">Under Review</option>
                              <option value="Resolved">Resolved</option>
                            </select>
                          </td>
                        </tr>
                      ))
                    )}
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
                  onSubmit={async (e) => {
                    e.preventDefault()
                    const title = notifDraft.title.trim()
                    const message = notifDraft.message.trim()
                    if (!title || !message || sendingBroadcast) return
                    setSendingBroadcast(true)
                    try {
                      const saved = await apiFetch('/api/admin/broadcasts', {
                        method: 'POST',
                        body: JSON.stringify({
                          audience: notifDraft.audience,
                          title,
                          message,
                        }),
                      })
                      setSentNotifs((prev) => [saved, ...prev])
                      setNotifDraft({ audience: notifDraft.audience, title: '', message: '' })
                      showNotice(
                        'success',
                        `Broadcast sent to ${saved.recipientCount} recipient${saved.recipientCount === 1 ? '' : 's'} (${saved.audience}).`
                      )
                      await loadAllAdminData()
                    } catch (err) {
                      showNotice('error', err.message)
                    } finally {
                      setSendingBroadcast(false)
                    }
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
                      maxLength={180}
                      required
                    />
                  </div>
                  <div className="admin-field full">
                    <label>Message</label>
                    <textarea
                      rows="3"
                      placeholder="Write notification message..."
                      value={notifDraft.message}
                      onChange={(e) => setNotifDraft((p) => ({ ...p, message: e.target.value }))}
                      maxLength={1500}
                      required
                    />
                  </div>
                  <div className="admin-field full">
                    <button
                      type="submit"
                      className="admin-btn-primary"
                      disabled={sendingBroadcast || !notifDraft.title.trim() || !notifDraft.message.trim()}
                    >
                      {sendingBroadcast ? 'Sending...' : 'Send Broadcast'}
                    </button>
                  </div>
                </form>
              </section>

              <section className="admin-card">
                <div className="admin-card-head">
                  <div>
                    <h2>Sent Notifications ({sentNotifs.length})</h2>
                    <p>Recent platform alerts stored in PostgreSQL</p>
                  </div>
                </div>
                <div className="admin-bar-list">
                  {sentNotifs.length === 0 ? (
                    <p className="admin-empty">No broadcast notifications sent yet.</p>
                  ) : (
                    sentNotifs.map((n) => (
                      <div key={n.id} className="admin-mini-card">
                        <div className="admin-card-head">
                          <strong>{n.title}</strong>
                          <button
                            type="button"
                            className="admin-btn-reject"
                            onClick={async () => {
                              try {
                                await apiFetch(`/api/admin/broadcasts/${n.id}`, {
                                  method: 'DELETE',
                                })
                                setSentNotifs((prev) => prev.filter((item) => item.id !== n.id))
                                showNotice('success', `Deleted broadcast "${n.title}".`)
                              } catch (err) {
                                showNotice('error', err.message)
                              }
                            }}
                          >
                            Delete
                          </button>
                        </div>
                        {n.message && (
                          <p style={{ margin: '4px 0', fontSize: 13, color: '#334155', lineHeight: 1.45 }}>
                            {n.message}
                          </p>
                        )}
                        <span className="admin-cell-sub">
                          {n.audience} &bull; {n.recipientCount ?? 0} recipient{n.recipientCount === 1 ? '' : 's'} &bull; {formatDateTime(n.createdAt)}
                        </span>
                      </div>
                    ))
                  )}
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
                  {categories
                    .filter((c) => c.active)
                    .map((service) => {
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
                            {service.icon ? (
                              <img src={service.icon} alt={service.name} />
                            ) : (
                              <span className="admin-cat-fallback-letter">
                                {service.name.charAt(0).toUpperCase()}
                              </span>
                            )}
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
                  <h2>
                    Admin Activity Logs ({visibleLogs.length}
                    {!isLogsFiltered && filteredLogs.length > 10 ? ` of ${filteredLogs.length}` : ''})
                  </h2>
                  <p>
                    {!isLogsFiltered && filteredLogs.length > 10
                      ? 'Showing latest 10 logs — select a date or search to view older records'
                      : 'Persisted audit trail stored in PostgreSQL'}
                  </p>
                </div>
                <button type="button" className="admin-btn-ghost" onClick={loadAllAdminData}>
                  Refresh Logs
                </button>
              </div>
              <div className="admin-inline-filters">
                <div className="admin-inline-search">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <circle cx="11" cy="11" r="7" />
                    <line x1="16.5" y1="16.5" x2="21" y2="21" />
                  </svg>
                  <input
                    type="search"
                    placeholder="Search admin, action, target, details..."
                    value={logSearch}
                    onChange={(e) => setLogSearch(e.target.value)}
                  />
                </div>
                <input
                  type="date"
                  className="admin-select admin-date-filter"
                  value={logDate}
                  onChange={(e) => setLogDate(e.target.value)}
                  aria-label="Filter activity logs by date"
                />
                {(logSearch || logDate) && (
                  <button
                    type="button"
                    className="admin-btn-ghost"
                    onClick={() => {
                      setLogSearch('')
                      setLogDate('')
                    }}
                  >
                    Clear
                  </button>
                )}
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
                    {visibleLogs.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="admin-empty">
                          {logSearch || logDate
                            ? 'No activity logs match the current search or date filter.'
                            : 'No admin actions recorded yet. Approve an application or update a role to create audit logs.'}
                        </td>
                      </tr>
                    ) : (
                      visibleLogs.map((entry) => (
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
