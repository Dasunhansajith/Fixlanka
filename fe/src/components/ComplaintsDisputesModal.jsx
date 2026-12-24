import { useEffect, useMemo, useState } from 'react'
import { SERVICES } from '../constants/services'
import { getAuthToken } from '../utils/authStorage'
import VerifiedBadge from './VerifiedBadge'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8082'

function formatDisputeDate(iso) {
  if (!iso) return ''
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Colombo',
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(iso))
  } catch {
    return ''
  }
}

function ComplaintsDisputesModal({ user, onClose, onDisputeCreated }) {
  const isTech = user.role === 'TECHNICIAN'
  const [modalTab, setModalTab] = useState('SUBMIT')
  const [partyRole, setPartyRole] = useState(isTech ? 'USER' : 'TECHNICIAN')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [partyQuery, setPartyQuery] = useState('')
  const [categories, setCategories] = useState(() => SERVICES.map((s) => s.name))
  const [parties, setParties] = useState([])
  const [selectedParty, setSelectedParty] = useState(null)
  const [loadingParties, setLoadingParties] = useState(false)

  const [issueSummary, setIssueSummary] = useState('')
  const [severity, setSeverity] = useState('Medium')
  const [submitting, setSubmitting] = useState(false)
  const [statusMsg, setStatusMsg] = useState(null)
  const [myDisputes, setMyDisputes] = useState([])

  useEffect(() => {
    const token = getAuthToken()
    fetch(`${API_BASE_URL}/api/categories`)
      .then((res) => (res.ok ? res.json() : null))
      .then((rows) => {
        if (Array.isArray(rows) && rows.length > 0) {
          setCategories(rows.map((c) => c.name))
        }
      })
      .catch(() => {})

    if (!token) return
    fetch(`${API_BASE_URL}/api/disputes/my`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => (res.ok ? res.json() : []))
      .then((rows) => {
        if (Array.isArray(rows)) setMyDisputes(rows)
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    const token = getAuthToken()
    if (!token) return
    let active = true
    const timer = setTimeout(() => {
      setLoadingParties(true)
      const params = new URLSearchParams()
      if (partyRole) params.set('role', partyRole)
      if (partyRole === 'TECHNICIAN' && categoryFilter) params.set('category', categoryFilter)
      if (partyQuery.trim()) params.set('q', partyQuery.trim())

      fetch(`${API_BASE_URL}/api/disputes/parties?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => (res.ok ? res.json() : []))
        .then((rows) => {
          if (active && Array.isArray(rows)) setParties(rows)
        })
        .catch(() => {})
        .finally(() => {
          if (active) setLoadingParties(false)
        })
    }, 180)

    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [partyRole, categoryFilter, partyQuery])

  const partySummary = useMemo(() => {
    if (partyRole === 'TECHNICIAN') {
      return {
        customerName: user.fullName,
        customerId: isTech ? null : user.id,
        technicianName: selectedParty?.fullName || '',
        technicianId: selectedParty?.userId || null,
      }
    }
    return {
      customerName: selectedParty?.fullName || '',
      customerId: selectedParty?.userId || null,
      technicianName: user.fullName,
      technicianId: isTech ? user.id : null,
    }
  }, [partyRole, user, isTech, selectedParty])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setStatusMsg(null)
    if (!selectedParty) {
      setStatusMsg({
        type: 'error',
        text: `Please search and select the ${partyRole === 'TECHNICIAN' ? 'technician' : 'customer'} involved.`,
      })
      return
    }
    if (!issueSummary.trim()) {
      setStatusMsg({ type: 'error', text: 'Please describe the issue summary.' })
      return
    }
    const token = getAuthToken()
    if (!token) return

    setSubmitting(true)
    try {
      const derivedCategory =
        categoryFilter ||
        selectedParty.categories?.[0] ||
        (partyRole === 'USER' ? 'Customer Dispute' : 'General')

      const res = await fetch(`${API_BASE_URL}/api/disputes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          customerId: partySummary.customerId,
          customerName: partySummary.customerName,
          technicianId: partySummary.technicianId,
          technicianName: partySummary.technicianName,
          category: derivedCategory,
          issueSummary: issueSummary.trim(),
          severity,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setStatusMsg({ type: 'error', text: data.message || 'Could not submit complaint.' })
        return
      }
      setMyDisputes((prev) => [data, ...prev])
      if (onDisputeCreated) onDisputeCreated(data)
      setSelectedParty(null)
      setPartyQuery('')
      setIssueSummary('')
      setSeverity('Medium')
      setStatusMsg({
        type: 'success',
        text: `Submitted ${data.code}. Our admin team will review it shortly.`,
      })
    } catch {
      setStatusMsg({ type: 'error', text: 'Network error while submitting complaint.' })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      className="cust-profile-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Complaints and Disputes"
      onClick={onClose}
    >
      <div className="dsp-modal" onClick={(e) => e.stopPropagation()}>
        <div className="dsp-modal-head">
          <div>
            <h3>Complaints &amp; Disputes</h3>
            <p>Report a service issue directly to the FixLanka Admin team</p>
          </div>
          <button
            type="button"
            className="cust-profile-close"
            onClick={onClose}
            aria-label="Close Complaints & Disputes"
          >
            &times;
          </button>
        </div>

        <div className="dsp-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={modalTab === 'SUBMIT'}
            className={`dsp-tab ${modalTab === 'SUBMIT' ? 'active' : ''}`}
            onClick={() => setModalTab('SUBMIT')}
          >
            New Complaint
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={modalTab === 'HISTORY'}
            className={`dsp-tab ${modalTab === 'HISTORY' ? 'active' : ''}`}
            onClick={() => setModalTab('HISTORY')}
          >
            My Reports ({myDisputes.length})
          </button>
        </div>

        {modalTab === 'SUBMIT' ? (
          <form className="dsp-form" onSubmit={handleSubmit}>
            {statusMsg && (
              <div className={`acc-alert ${statusMsg.type}`} role="alert">
                {statusMsg.text}
              </div>
            )}

            <div className="dsp-party-header">
              <div className="dsp-your-chip">
                <span>{isTech ? 'Technician (You)' : 'Customer (You)'}</span>
                <strong>{user.fullName}</strong>
              </div>

              <div className="dsp-role-switch" role="group" aria-label="Select counterpart role">
                <button
                  type="button"
                  className={partyRole === 'TECHNICIAN' ? 'active' : ''}
                  onClick={() => {
                    setPartyRole('TECHNICIAN')
                    setSelectedParty(null)
                    setPartyQuery('')
                  }}
                >
                  Search Technician
                </button>
                <button
                  type="button"
                  className={partyRole === 'USER' ? 'active' : ''}
                  onClick={() => {
                    setPartyRole('USER')
                    setCategoryFilter('')
                    setSelectedParty(null)
                    setPartyQuery('')
                  }}
                >
                  Search Customer
                </button>
              </div>
            </div>

            <div className="dsp-field-group">
              <label className="cust-review-label">
                Customer &amp; Technician ({partyRole === 'TECHNICIAN' ? 'Select Technician' : 'Select Customer'})
              </label>

              {selectedParty ? (
                <div className="dsp-selected-party">
                  <div className="dsp-selected-meta">
                    {selectedParty.photo ? (
                      <img src={selectedParty.photo} alt={selectedParty.fullName} className="dsp-party-avatar" />
                    ) : (
                      <div className="dsp-party-avatar fallback">
                        {selectedParty.fullName.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div>
                      <strong>
                        {selectedParty.fullName}
                        {selectedParty.role === 'TECHNICIAN' && <VerifiedBadge size={14} />}
                      </strong>
                      <span>
                        {selectedParty.businessName ? `${selectedParty.businessName} • ` : ''}
                        {selectedParty.categories?.length ? `${selectedParty.categories.join(', ')} • ` : ''}
                        {selectedParty.district || 'Sri Lanka'}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="acc-btn-danger-ghost"
                    onClick={() => setSelectedParty(null)}
                  >
                    Change
                  </button>
                </div>
              ) : (
                <>
                  <div className="dsp-search-bar-row">
                    {partyRole === 'TECHNICIAN' && (
                      <select
                        className="dsp-select"
                        value={categoryFilter}
                        onChange={(e) => setCategoryFilter(e.target.value)}
                        aria-label="Filter technicians by category"
                      >
                        <option value="">All Categories</option>
                        {categories.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    )}

                    <input
                      type="search"
                      className="dsp-search-input"
                      placeholder={
                        partyRole === 'TECHNICIAN'
                          ? 'Search technician name, business, district...'
                          : 'Search customer name, email, district...'
                      }
                      value={partyQuery}
                      onChange={(e) => setPartyQuery(e.target.value)}
                    />
                  </div>

                  <div className="dsp-results-list">
                    {loadingParties ? (
                      <p className="dsp-empty">Searching...</p>
                    ) : parties.length === 0 ? (
                      <p className="dsp-empty">
                        No matching {partyRole === 'TECHNICIAN' ? 'technicians' : 'customers'} found.
                      </p>
                    ) : (
                      parties.map((p) => (
                        <button
                          key={`${p.role}-${p.userId}`}
                          type="button"
                          className="dsp-party-option"
                          onClick={() => {
                            setSelectedParty(p)
                            setStatusMsg(null)
                          }}
                        >
                          {p.photo ? (
                            <img src={p.photo} alt={p.fullName} className="dsp-party-avatar sm" />
                          ) : (
                            <div className="dsp-party-avatar sm fallback">
                              {p.fullName.charAt(0).toUpperCase()}
                            </div>
                          )}
                          <div className="dsp-party-option-info">
                            <strong>
                              {p.fullName}
                              {p.role === 'TECHNICIAN' && <VerifiedBadge size={13} />}
                            </strong>
                            <span>
                              {p.businessName ? `${p.businessName} • ` : ''}
                              {p.categories?.length ? `${p.categories.join(', ')} • ` : ''}
                              {p.district || 'Sri Lanka'}
                            </span>
                          </div>
                          <span className="dsp-pick-pill">Select</span>
                        </button>
                      ))
                    )}
                  </div>
                </>
              )}
            </div>

            <div className="dsp-field-group">
              <label htmlFor="dspIssueSummary" className="cust-review-label">
                Issue Summary
              </label>
              <textarea
                id="dspIssueSummary"
                className="cust-review-textarea"
                rows={3}
                maxLength={1200}
                value={issueSummary}
                onChange={(e) => setIssueSummary(e.target.value)}
                placeholder="Describe the issue clearly (e.g., delayed arrival, fee mismatch, incomplete repair)..."
                required
              />
            </div>

            <div className="dsp-field-group">
              <span className="cust-review-label">Severity</span>
              <div className="dsp-severity-row" role="radiogroup" aria-label="Dispute severity">
                {['Low', 'Medium', 'High'].map((level) => (
                  <button
                    key={level}
                    type="button"
                    className={`dsp-severity-btn ${level.toLowerCase()} ${
                      severity === level ? 'active' : ''
                    }`}
                    onClick={() => setSeverity(level)}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>

            <div className="cust-profile-modal-foot">
              <button type="button" className="tech-pro-link-btn" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="tech-complete-job-btn" disabled={submitting}>
                {submitting ? 'Submitting...' : 'Submit Complaint'}
              </button>
            </div>
          </form>
        ) : (
          <div className="dsp-history-list">
            {myDisputes.length === 0 ? (
              <p className="dsp-empty">You have not submitted any complaints or disputes yet.</p>
            ) : (
              myDisputes.map((dsp) => (
                <div key={dsp.id} className="dsp-history-card">
                  <div className="dsp-history-top">
                    <div>
                      <strong>{dsp.code}</strong>
                      <span className="dsp-history-date">{formatDisputeDate(dsp.createdAt)}</span>
                    </div>
                    <div className="dsp-history-badges">
                      <span
                        className={`dash-card-pill ${
                          dsp.severity === 'High'
                            ? 'red'
                            : dsp.severity === 'Medium'
                              ? 'amber'
                              : 'navy'
                        }`}
                      >
                        {dsp.severity}
                      </span>
                      <span
                        className={`dash-card-pill ${
                          dsp.status === 'Resolved'
                            ? 'green'
                            : dsp.status === 'Under Review'
                              ? 'amber'
                              : 'navy'
                        }`}
                      >
                        {dsp.status}
                      </span>
                    </div>
                  </div>
                  <div className="dsp-history-parties">
                    {dsp.customerName} vs {dsp.technicianName}
                    {dsp.category ? ` • ${dsp.category}` : ''}
                  </div>
                  <p className="dsp-history-summary">{dsp.issueSummary}</p>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default ComplaintsDisputesModal
