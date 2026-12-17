import { useEffect, useRef, useState } from 'react'
import { getAuthToken } from '../utils/authStorage'
import VerifiedBadge from './VerifiedBadge'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8082'

const PROVINCE_DISTRICTS = {
  Western: ['Colombo', 'Gampaha', 'Kalutara'],
  Central: ['Kandy', 'Matale', 'Nuwara Eliya'],
  Southern: ['Galle', 'Matara', 'Hambantota'],
  'North Western': ['Kurunegala', 'Puttalam'],
  Sabaragamuwa: ['Ratnapura', 'Kegalle'],
  Uva: ['Badulla', 'Monaragala'],
  'North Central': ['Anuradhapura', 'Polonnaruwa'],
  Eastern: ['Trincomalee', 'Batticaloa', 'Ampara'],
  Northern: ['Jaffna', 'Kilinochchi', 'Mannar', 'Mullaitivu', 'Vavuniya'],
}

function SriLankaFlag() {
  return (
    <svg width="22" height="15" viewBox="0 0 24 16" aria-hidden="true" className="acc-sl-flag">
      <rect width="24" height="16" rx="2" fill="#F4A62A" />
      <rect x="1.2" y="1.2" width="3.1" height="13.6" fill="#16A36A" />
      <rect x="4.3" y="1.2" width="3.1" height="13.6" fill="#EA580C" />
      <rect x="8.2" y="1.2" width="14.6" height="13.6" fill="#881337" />
      <circle cx="15.5" cy="8" r="3" fill="#F4A62A" />
    </svg>
  )
}

function stripMobilePrefix(raw) {
  if (!raw) return ''
  let digits = String(raw).replace(/\D/g, '')
  if (digits.startsWith('94') && digits.length > 9) digits = digits.slice(2)
  else if (digits.startsWith('0') && digits.length > 9) digits = digits.slice(1)
  return digits.slice(0, 9)
}

function SettingsIcon({ name }) {
  switch (name) {
    case 'security':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2l7 4v6c0 5-3.5 9.3-7 10-3.5-.7-7-5-7-10V6l7-4Z" />
          <path d="M9.5 12l2 2 3.5-4" />
        </svg>
      )
    case 'notifications':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M18 8a6 6 0 1 0-12 0c0 7-3 8.5-3 8.5h18s-3-1.5-3-8.5" />
          <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
        </svg>
      )
    case 'privacy':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <rect x="4" y="11" width="16" height="10" rx="2" />
          <path d="M8 11V7a4 4 0 0 1 8 0v4" />
        </svg>
      )
    case 'language':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18" />
          <path d="M12 3a13 13 0 0 1 0 18" />
          <path d="M12 3a13 13 0 0 0 0 18" />
        </svg>
      )
    case 'help':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9" />
          <path d="M9.5 9a2.8 2.8 0 0 1 5.3 1c0 1.8-2.8 2.3-2.8 4" />
          <circle cx="12" cy="17.5" r="0.8" fill="currentColor" stroke="none" />
        </svg>
      )
    case 'legal':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
          <path d="M14 2v6h6" />
          <line x1="8" y1="13" x2="16" y2="13" />
          <line x1="8" y1="17" x2="13" y2="17" />
        </svg>
      )
    default:
      return null
  }
}

function AccountSection({ user, onUserUpdate, onLogout, onNavigateTab }) {
  const [fullName, setFullName] = useState(user.fullName || '')
  const [mobileDigits, setMobileDigits] = useState(() => stripMobilePrefix(user.mobileNumber))
  const [province, setProvince] = useState(user.province || '')
  const [district, setDistrict] = useState(user.district || '')
  const [nicNumber, setNicNumber] = useState(user.nicNumber || '')
  const [avatarUrl, setAvatarUrl] = useState(user.avatarUrl || '')
  const [saving, setSaving] = useState(false)
  const [statusMsg, setStatusMsg] = useState(null)

  const [openSetting, setOpenSetting] = useState(null)
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [pwStatus, setPwStatus] = useState(null)
  const [pwSaving, setPwSaving] = useState(false)

  const [notifPrefs, setNotifPrefs] = useState({
    email: true,
    booking: true,
    quote: true,
  })
  const [language, setLanguage] = useState('English')
  const [techApp, setTechApp] = useState(null)

  useEffect(() => {
    if (user.role !== 'TECHNICIAN') return
    const token = getAuthToken()
    if (!token) return
    let active = true
    fetch(`${API_BASE_URL}/api/technician/my-application`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => (res.status === 200 ? res.json() : null))
      .then((data) => {
        if (active && data) setTechApp(data)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [user.role])

  const techCategories = techApp?.serviceCategories?.join(', ') || ''
  const roleLabel =
    user.role === 'TECHNICIAN'
      ? techCategories
        ? `${techCategories} Technician`
        : 'Verified Technician'
      : 'Customer'

  const fileInputRef = useRef(null)
  const availableDistricts = province ? PROVINCE_DISTRICTS[province] || [] : []

  const handlePhotoSelect = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setStatusMsg({ type: 'error', text: 'Please select a valid image file.' })
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      const img = new Image()
      img.onload = () => {
        const size = 240
        const canvas = document.createElement('canvas')
        canvas.width = size
        canvas.height = size
        const ctx = canvas.getContext('2d')
        const minDim = Math.min(img.width, img.height)
        const sx = (img.width - minDim) / 2
        const sy = (img.height - minDim) / 2
        ctx.drawImage(img, sx, sy, minDim, minDim, 0, 0, size, size)
        const dataUrl = canvas.toDataURL('image/jpeg', 0.84)
        setAvatarUrl(dataUrl)
        setStatusMsg(null)
      }
      img.src = reader.result
    }
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  const handleProvinceChange = (e) => {
    const nextProvince = e.target.value
    setProvince(nextProvince)
    const nextDistricts = PROVINCE_DISTRICTS[nextProvince] || []
    if (!nextDistricts.includes(district)) {
      setDistrict('')
    }
  }

  const handleMobileChange = (e) => {
    let digits = e.target.value.replace(/\D/g, '')
    if (digits.startsWith('94') && digits.length > 9) digits = digits.slice(2)
    else if (digits.startsWith('0') && digits.length > 9) digits = digits.slice(1)
    setMobileDigits(digits.slice(0, 9))
  }

  const handleProfileSave = async (e) => {
    e.preventDefault()
    setStatusMsg(null)

    if (!fullName.trim()) {
      setStatusMsg({ type: 'error', text: 'Full Name is required.' })
      return
    }
    if (mobileDigits && !/^[1-9]\d{8}$/.test(mobileDigits)) {
      setStatusMsg({ type: 'error', text: 'Enter a valid 9-digit Sri Lankan mobile number.' })
      return
    }
    if (nicNumber.trim() && !/^([0-9]{9}[vVxX]|[0-9]{12})$/.test(nicNumber.trim())) {
      setStatusMsg({
        type: 'error',
        text: 'Enter a valid Sri Lankan NIC (e.g., 199912345678 or 991234567V).',
      })
      return
    }

    const token = getAuthToken()
    if (!token) return

    setSaving(true)
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          fullName: fullName.trim(),
          mobileNumber: mobileDigits ? `+94${mobileDigits}` : '',
          province,
          district,
          nicNumber: nicNumber.trim().toUpperCase(),
          avatarUrl: avatarUrl || '',
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        throw new Error(data.message || 'Could not update profile.')
      }
      onUserUpdate(data)
      setStatusMsg({ type: 'success', text: 'Profile updated and saved successfully.' })
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.message || 'Failed to update profile.' })
    } finally {
      setSaving(false)
    }
  }

  const handlePasswordChange = async (e) => {
    e.preventDefault()
    setPwStatus(null)
    if (newPassword !== confirmPassword) {
      setPwStatus({ type: 'error', text: 'New passwords do not match.' })
      return
    }
    const token = getAuthToken()
    if (!token) return

    setPwSaving(true)
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/password`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ currentPassword, newPassword, confirmPassword }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.message || 'Failed to change password.')
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setPwStatus({ type: 'success', text: data.message || 'Password updated successfully.' })
    } catch (err) {
      setPwStatus({ type: 'error', text: err.message })
    } finally {
      setPwSaving(false)
    }
  }

  const handleDownloadData = () => {
    const blob = new Blob([JSON.stringify(user, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'fixlanka-account-data.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  const toggleSetting = (key) => {
    setOpenSetting((prev) => (prev === key ? null : key))
    setPwStatus(null)
  }

  const completedCount = [
    fullName.trim(),
    mobileDigits,
    user.email,
    province,
    district,
    nicNumber.trim(),
  ].filter(Boolean).length

  return (
    <section className="dash-section">
      {/* Top Split: Left = Editable Profile Form, Right = Customer Details Card */}
      <div className="acc-top-grid">
        <div className="acc-profile-panel">
        <div className="acc-header">
          <div>
            <span className="acc-section-eyebrow">Personal Information</span>
            <div className="acc-title-row">
              <h2>My Profile</h2>
              <span className="acc-role-badge">
                {roleLabel}
              </span>
            </div>
          </div>
        </div>

        <div className="acc-photo-row">
          {avatarUrl ? (
            <img className="acc-avatar-preview" src={avatarUrl} alt={fullName || 'Profile'} />
          ) : (
            <div className="acc-avatar-preview">
              {(fullName || user.fullName || 'U').charAt(0).toUpperCase()}
            </div>
          )}

          <div className="acc-photo-info">
            <span className="acc-photo-title">Profile Picture</span>
            <div className="acc-photo-actions">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                hidden
                onChange={handlePhotoSelect}
              />
              <button
                type="button"
                className="acc-btn-secondary"
                onClick={() => fileInputRef.current?.click()}
              >
                Upload / Change Photo
              </button>
              {avatarUrl && (
                <button
                  type="button"
                  className="acc-btn-danger-ghost"
                  onClick={() => setAvatarUrl('')}
                >
                  Remove Photo
                </button>
              )}
            </div>
          </div>
        </div>

        {statusMsg && (
          <div className={`acc-alert ${statusMsg.type}`} role="alert">
            {statusMsg.text}
          </div>
        )}

        <form className="acc-form" onSubmit={handleProfileSave}>
          <div className="acc-form-grid">
            <div className="acc-field">
              <label htmlFor="accFullName">01. Full Name</label>
              <input
                id="accFullName"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Full name"
                required
              />
            </div>

            <div className="acc-field">
              <label htmlFor="accMobile">02. Mobile Number</label>
              <div className="acc-phone-group">
                <span className="acc-phone-prefix">
                  <SriLankaFlag />
                  <span>+94</span>
                </span>
                <input
                  id="accMobile"
                  type="tel"
                  inputMode="numeric"
                  value={mobileDigits}
                  onChange={handleMobileChange}
                  placeholder="77 123 4567"
                  maxLength={9}
                />
              </div>
            </div>

            <div className="acc-field">
              <label htmlFor="accEmail">03. Email Address</label>
              <input
                id="accEmail"
                type="email"
                value={user.email || ''}
                readOnly
                className="acc-readonly"
              />
            </div>

            <div className="acc-field">
              <label htmlFor="accProvince">04. Province</label>
              <select id="accProvince" value={province} onChange={handleProvinceChange}>
                <option value="">Select Province</option>
                {Object.keys(PROVINCE_DISTRICTS).map((prov) => (
                  <option key={prov} value={prov}>
                    {prov}
                  </option>
                ))}
              </select>
            </div>

            <div className="acc-field">
              <label htmlFor="accDistrict">05. District</label>
              <select
                id="accDistrict"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                disabled={!province}
              >
                <option value="">{province ? 'District' : 'Province first'}</option>
                {availableDistricts.map((dist) => (
                  <option key={dist} value={dist}>
                    {dist}
                  </option>
                ))}
              </select>
            </div>

            <div className="acc-field">
              <label htmlFor="accNic">06. NIC Number</label>
              <input
                id="accNic"
                type="text"
                value={nicNumber}
                onChange={(e) => setNicNumber(e.target.value.toUpperCase())}
                placeholder="NIC number"
                maxLength={12}
              />
            </div>
          </div>

          <div className="acc-save-row">
            <button type="submit" className="acc-save-btn" disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
        </div>

        {/* Right Column: Live Customer Details Card */}
        <aside className="acc-details-card" aria-label="Customer profile summary">
          <div className="acc-details-banner">
            <span className="acc-details-brand">FIXLANKA ID</span>
            <span className="acc-details-status">● Active</span>
          </div>

          <div className="acc-details-body">
            <div className="acc-details-identity">
              {avatarUrl ? (
                <img className="acc-details-avatar" src={avatarUrl} alt={fullName || 'Customer'} />
              ) : (
                <div className="acc-details-avatar">
                  {(fullName || user.fullName || 'U').charAt(0).toUpperCase()}
                </div>
              )}
              <div>
                <h3>
                  {fullName || user.fullName}
                  {user.role === 'TECHNICIAN' && <VerifiedBadge size={17} />}
                </h3>
                <p>{user.email}</p>
              </div>
            </div>

            <div className="acc-details-list">
              <div className="acc-details-row">
                <span>Role</span>
                <strong>
                  {roleLabel}
                  {user.role === 'TECHNICIAN' && <VerifiedBadge size={15} />}
                </strong>
              </div>
              {user.role === 'TECHNICIAN' && techCategories && (
                <div className="acc-details-row">
                  <span>Category</span>
                  <strong>{techCategories}</strong>
                </div>
              )}
              <div className="acc-details-row">
                <span>Mobile</span>
                <strong>{mobileDigits ? `+94 ${mobileDigits}` : 'Not added'}</strong>
              </div>
              <div className="acc-details-row">
                <span>Province</span>
                <strong>{province || 'Not selected'}</strong>
              </div>
              <div className="acc-details-row">
                <span>District</span>
                <strong>{district || 'Not selected'}</strong>
              </div>
              <div className="acc-details-row">
                <span>NIC Number</span>
                <strong>{nicNumber || 'Not added'}</strong>
              </div>
              <div className="acc-details-row">
                <span>Login Type</span>
                <strong>{user.provider}</strong>
              </div>
            </div>

            <div className="acc-completion">
              <div className="acc-completion-head">
                <span>Profile Completion</span>
                <strong>{completedCount}/6</strong>
              </div>
              <div className="acc-completion-bar">
                <div
                  className="acc-completion-fill"
                  style={{ width: `${Math.round((completedCount / 6) * 100)}%` }}
                />
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Bottom Card: Settings & Legal List matching uploaded reference */}
      <div className="acc-settings-panel">
        <div className="acc-setting-group">
          <button
            type="button"
            className="acc-setting-row"
            onClick={() => toggleSetting('security')}
            aria-expanded={openSetting === 'security'}
          >
            <span className="acc-setting-left">
              <span className="acc-setting-icon">
                <SettingsIcon name="security" />
              </span>
              <span className="acc-setting-text">
                <strong>Security &amp; Login</strong>
                <small>Change Password, Email, Phone, Login Sessions</small>
              </span>
            </span>
            <span className={`acc-chevron ${openSetting === 'security' ? 'open' : ''}`}>&rsaquo;</span>
          </button>

          {openSetting === 'security' && (
            <div className="acc-setting-drawer">
              <div className="acc-drawer-meta">
                <span>Login Provider: <strong>{user.provider}</strong></span>
                <span>Session: <strong>Active (JWT)</strong></span>
              </div>

              {user.provider === 'LOCAL' ? (
                <form className="acc-pw-form" onSubmit={handlePasswordChange}>
                  {pwStatus && (
                    <div className={`acc-alert ${pwStatus.type}`} role="alert">
                      {pwStatus.text}
                    </div>
                  )}
                  <div className="acc-pw-grid">
                    <input
                      type="password"
                      placeholder="Current password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      required
                    />
                    <input
                      type="password"
                      placeholder="New password (min 6)"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      minLength={6}
                      required
                    />
                    <input
                      type="password"
                      placeholder="Confirm new password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      minLength={6}
                      required
                    />
                  </div>
                  <button type="submit" className="acc-btn-secondary" disabled={pwSaving}>
                    {pwSaving ? 'Updating...' : 'Update Password'}
                  </button>
                </form>
              ) : (
                <p className="acc-drawer-note">
                  Signed in with Google ({user.email}). Password management is handled by your
                  Google account.
                </p>
              )}
            </div>
          )}
        </div>

        <div className="acc-setting-group">
          <button
            type="button"
            className="acc-setting-row"
            onClick={() => toggleSetting('notifications')}
            aria-expanded={openSetting === 'notifications'}
          >
            <span className="acc-setting-left">
              <span className="acc-setting-icon">
                <SettingsIcon name="notifications" />
              </span>
              <span className="acc-setting-text">
                <strong>Notification Settings</strong>
                <small>Email, Booking, Quote Notifications</small>
              </span>
            </span>
            <span className={`acc-chevron ${openSetting === 'notifications' ? 'open' : ''}`}>&rsaquo;</span>
          </button>

          {openSetting === 'notifications' && (
            <div className="acc-setting-drawer acc-toggles-list">
              {[
                { key: 'email', label: 'Email Notifications' },
                { key: 'booking', label: 'Booking Updates' },
                { key: 'quote', label: 'Technician Quote Alerts' },
              ].map((item) => (
                <label key={item.key} className="acc-toggle-item">
                  <span>{item.label}</span>
                  <input
                    type="checkbox"
                    checked={notifPrefs[item.key]}
                    onChange={(e) =>
                      setNotifPrefs((prev) => ({ ...prev, [item.key]: e.target.checked }))
                    }
                  />
                </label>
              ))}
            </div>
          )}
        </div>

        <div className="acc-setting-group">
          <button
            type="button"
            className="acc-setting-row"
            onClick={() => toggleSetting('privacy')}
            aria-expanded={openSetting === 'privacy'}
          >
            <span className="acc-setting-left">
              <span className="acc-setting-icon">
                <SettingsIcon name="privacy" />
              </span>
              <span className="acc-setting-text">
                <strong>Privacy Settings</strong>
                <small>Data Privacy, Download Data, Account Deletion</small>
              </span>
            </span>
            <span className={`acc-chevron ${openSetting === 'privacy' ? 'open' : ''}`}>&rsaquo;</span>
          </button>

          {openSetting === 'privacy' && (
            <div className="acc-setting-drawer">
              <p className="acc-drawer-note">
                Your personal details are used only to connect you with verified FixLanka
                technicians.
              </p>
              <button type="button" className="acc-btn-secondary" onClick={handleDownloadData}>
                Download My Account Data (JSON)
              </button>
            </div>
          )}
        </div>

        <div className="acc-setting-group">
          <button
            type="button"
            className="acc-setting-row"
            onClick={() => toggleSetting('language')}
            aria-expanded={openSetting === 'language'}
          >
            <span className="acc-setting-left">
              <span className="acc-setting-icon">
                <SettingsIcon name="language" />
              </span>
              <span className="acc-setting-text">
                <strong>Language</strong>
                <small>English, Sinhala, Tamil ({language})</small>
              </span>
            </span>
            <span className={`acc-chevron ${openSetting === 'language' ? 'open' : ''}`}>&rsaquo;</span>
          </button>

          {openSetting === 'language' && (
            <div className="acc-setting-drawer acc-lang-row">
              {['English', 'සිංහල', 'தமிழ்'].map((lang) => (
                <button
                  key={lang}
                  type="button"
                  className={`acc-lang-pill ${language === lang ? 'active' : ''}`}
                  onClick={() => setLanguage(lang)}
                >
                  {lang}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="acc-setting-group">
          <button
            type="button"
            className="acc-setting-row"
            onClick={() => toggleSetting('help')}
            aria-expanded={openSetting === 'help'}
          >
            <span className="acc-setting-left">
              <span className="acc-setting-icon">
                <SettingsIcon name="help" />
              </span>
              <span className="acc-setting-text">
                <strong>Help &amp; Support</strong>
                <small>Contact Us, FAQs, Report a Problem</small>
              </span>
            </span>
            <span className={`acc-chevron ${openSetting === 'help' ? 'open' : ''}`}>&rsaquo;</span>
          </button>

          {openSetting === 'help' && (
            <div className="acc-setting-drawer acc-lang-row">
              <button
                type="button"
                className="acc-btn-secondary"
                onClick={() => onNavigateTab('HOTLINE')}
              >
                Open 24/7 Hotline
              </button>
              <button
                type="button"
                className="acc-btn-secondary"
                onClick={() => onNavigateTab('FAQ')}
              >
                View FAQs
              </button>
            </div>
          )}
        </div>

        <div className="acc-setting-group">
          <button
            type="button"
            className="acc-setting-row"
            onClick={() => toggleSetting('legal')}
            aria-expanded={openSetting === 'legal'}
          >
            <span className="acc-setting-left">
              <span className="acc-setting-icon">
                <SettingsIcon name="legal" />
              </span>
              <span className="acc-setting-text">
                <strong>About &amp; Legal</strong>
                <small>About FixLanka, Terms, Privacy Policy</small>
              </span>
            </span>
            <span className={`acc-chevron ${openSetting === 'legal' ? 'open' : ''}`}>&rsaquo;</span>
          </button>

          {openSetting === 'legal' && (
            <div className="acc-setting-drawer">
              <p className="acc-drawer-note">
                <strong>FixLanka</strong> — Sri Lanka’s 1st smart repair experience connecting
                customers with verified technicians islandwide.
              </p>
            </div>
          )}
        </div>

        <button type="button" className="acc-setting-row acc-logout-row" onClick={onLogout}>
          <span className="acc-setting-left">
            <span className="acc-setting-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
            </span>
            <span className="acc-setting-text">
              <strong>Logout</strong>
            </span>
          </span>
        </button>
      </div>
    </section>
  )
}

export default AccountSection
