import { useRef, useState } from 'react'
import TechnicianCoverageMap from './TechnicianCoverageMap'
import { ALL_DISTRICTS } from './sriLankaDistricts'
import VerifiedBadge from './VerifiedBadge'
import { getAuthToken } from '../utils/authStorage'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8082'

function compressWorkPhoto(file, maxDim = 680) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const img = new Image()
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height))
        const w = Math.max(1, Math.round(img.width * scale))
        const h = Math.max(1, Math.round(img.height * scale))
        const canvas = document.createElement('canvas')
        canvas.width = w
        canvas.height = h
        canvas.getContext('2d').drawImage(img, 0, 0, w, h)
        resolve(canvas.toDataURL('image/jpeg', 0.82))
      }
      img.onerror = reject
      img.src = reader.result
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

export function TechnicianWorkHistoryCard({
  myApplication,
  acceptedJobs = [],
  availableJobs = [],
  onViewAllHistory,
}) {
  const categoriesLabel = myApplication?.serviceCategories?.join(', ') || ''

  return (
    <div className="dash-partner-card tech-pro-hero-card">
      <div className="tech-pro-hero-top">
        <div>
          <div className="tech-pro-badge-row">
            <span className="dash-card-pill green">
              {categoriesLabel ? `${categoriesLabel} Technician` : 'Verified Technician'}
              <VerifiedBadge size={14} />
            </span>
          </div>
          <h2>My Work History</h2>
          <p className="tech-pro-subtitle">
            {myApplication?.businessName
              ? `${myApplication.businessName} • ${myApplication.district || 'Sri Lanka'}`
              : 'Accepted customer jobs & incoming requests'}
          </p>
        </div>

        <div className="tech-pro-actions">
          <button type="button" className="tech-pro-link-btn" onClick={onViewAllHistory}>
            History &rarr;
          </button>
        </div>
      </div>

      <div className="tech-count-grid">
        <button type="button" className="tech-count-box accepted" onClick={onViewAllHistory}>
          <span className="tech-count-number">{acceptedJobs.length}</span>
          <span className="tech-count-label">Accepted Jobs</span>
        </button>

        <button type="button" className="tech-count-box requests" onClick={onViewAllHistory}>
          <span className="tech-count-number">{availableJobs.length}</span>
          <span className="tech-count-label">Customer Requests</span>
        </button>
      </div>
    </div>
  )
}

export function TechnicianShowcaseSection({
  myApplication,
  acceptedJobs = [],
  workItems = [],
  serviceOptions,
  showAddForm,
  setShowAddForm,
  onWorkItemsChange,
}) {
  const defaultCategory = myApplication?.serviceCategories?.[0] || serviceOptions[0] || 'Plumbing'
  const defaultDistrict = myApplication?.district || 'Colombo'

  const [title, setTitle] = useState('')
  const [category, setCategory] = useState(defaultCategory)
  const [district, setDistrict] = useState(defaultDistrict)
  const [town, setTown] = useState(myApplication?.city || '')
  const [completedDate, setCompletedDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [photoData, setPhotoData] = useState('')
  const [notes, setNotes] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const fileInputRef = useRef(null)

  const handlePhotoSelect = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const compressed = await compressWorkPhoto(file)
      setPhotoData(compressed)
      setError('')
    } catch {
      setError('Could not read the selected image.')
    }
  }

  const handleSaveWork = async (e) => {
    e.preventDefault()
    if (!title.trim()) {
      setError('Please enter a job title.')
      return
    }
    const token = getAuthToken()
    if (!token) return

    setSaving(true)
    setError('')
    try {
      const res = await fetch(`${API_BASE_URL}/api/technician/work-history`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: title.trim(),
          category,
          district,
          town: town.trim(),
          completedDate,
          photoData,
          notes: notes.trim(),
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.message || 'Failed to save work item.')

      onWorkItemsChange((prev) => [data, ...prev])
      setTitle('')
      setTown(myApplication?.city || '')
      setPhotoData('')
      setNotes('')
      setShowAddForm(false)
    } catch (err) {
      setError(err.message || 'Could not save completed work.')
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteWork = async (id) => {
    const token = getAuthToken()
    if (!token) return
    try {
      const res = await fetch(`${API_BASE_URL}/api/technician/work-history/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      })
      if (res.ok) {
        onWorkItemsChange((prev) => prev.filter((item) => item.id !== id))
      }
    } catch {
      // Ignore transient network errors
    }
  }

  const onboardingPhotos = myApplication?.workPhotos || []
  const workPhotoEntries = workItems.filter((item) => item.photoData)
  const completedJobPhotos = acceptedJobs.filter((j) => j.workPhoto)

  return (
    <div className="tech-showcase-split">
      {/* LEFT SIDE: Work Photos & Portfolio */}
      <div className="dash-categories-panel tech-portfolio-panel">
        <div className="dash-categories-head">
          <div>
            <h2>Completed Work Photos</h2>
            <p className="tech-panel-sub">
              Showcase your completed repairs &amp; job photos to FixLanka customers
            </p>
          </div>
          <button
            type="button"
            className="tech-add-photo-btn"
            onClick={() => setShowAddForm((prev) => !prev)}
          >
            {showAddForm ? 'Close Form' : '+ Upload Work Photo'}
          </button>
        </div>

        {showAddForm && (
          <form className="tech-add-work-form" onSubmit={handleSaveWork}>
            {error && <div className="tech-form-error">{error}</div>}
            <div className="tech-add-work-grid">
              <div className="tech-add-field">
                <label htmlFor="workTitle">Job Title *</label>
                <input
                  id="workTitle"
                  placeholder="e.g., Inverter AC Full Service"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              <div className="tech-add-field">
                <label htmlFor="workCat">Service Category</label>
                <select
                  id="workCat"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  {serviceOptions.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="tech-add-field">
                <label htmlFor="workDist">District Worked *</label>
                <select
                  id="workDist"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                >
                  {ALL_DISTRICTS.map((dist) => (
                    <option key={dist} value={dist}>
                      {dist}
                    </option>
                  ))}
                </select>
              </div>

              <div className="tech-add-field">
                <label htmlFor="workTown">City / Town Worked</label>
                <input
                  id="workTown"
                  placeholder="e.g., Wariyapola"
                  value={town}
                  onChange={(e) => setTown(e.target.value)}
                />
              </div>

              <div className="tech-add-field">
                <label htmlFor="workDate">Completed Date</label>
                <input
                  id="workDate"
                  type="date"
                  value={completedDate}
                  onChange={(e) => setCompletedDate(e.target.value)}
                />
              </div>

              <div className="tech-add-field">
                <label>Work Photo</label>
                <div className="tech-photo-picker-row">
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
                    {photoData ? 'Change Photo' : 'Choose Photo'}
                  </button>
                  {photoData && <span className="tech-photo-ready">Photo selected</span>}
                </div>
              </div>
            </div>

            <div className="tech-add-field" style={{ marginTop: 8 }}>
              <label htmlFor="workNotes">Work Summary (Optional)</label>
              <input
                id="workNotes"
                placeholder="Brief note about what was fixed or installed..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            <div className="tech-add-form-footer">
              <button type="submit" className="dash-partner-cta" disabled={saving}>
                {saving ? 'Saving...' : 'Save Work & Update Map'}
              </button>
            </div>
          </form>
        )}

        <div className="tech-photo-gallery-grid">
          {completedJobPhotos.map((job) => (
            <article key={`job-${job.id}`} className="tech-photo-card">
              <div className="tech-photo-img-box">
                <img src={job.workPhoto} alt={job.title} />
              </div>
              <div className="tech-photo-meta">
                <strong>{job.title}</strong>
                <span>
                  {job.town ? `${job.town}, ` : ''}
                  {job.district} &bull; Accepted Job
                </span>
              </div>
            </article>
          ))}

          {workPhotoEntries.map((item) => (
            <article key={item.id} className="tech-photo-card">
              <div className="tech-photo-img-box">
                <img src={item.photoData} alt={item.title} />
                <button
                  type="button"
                  className="tech-photo-delete"
                  title="Remove work item"
                  onClick={() => handleDeleteWork(item.id)}
                >
                  &times;
                </button>
              </div>
              <div className="tech-photo-meta">
                <strong>{item.title}</strong>
                <span>
                  {item.town ? `${item.town}, ` : ''}
                  {item.district} &bull; {item.completedDate}
                </span>
              </div>
            </article>
          ))}

          {onboardingPhotos.map((src, idx) => (
            <article key={`onb-${idx}`} className="tech-photo-card">
              <div className="tech-photo-img-box">
                <img src={src} alt={`Previous work ${idx + 1}`} />
              </div>
              <div className="tech-photo-meta">
                <strong>Portfolio Sample #{idx + 1}</strong>
                <span>
                  {myApplication?.district || 'Sri Lanka'} &bull; Verified Onboarding
                </span>
              </div>
            </article>
          ))}

          {completedJobPhotos.length === 0 &&
            workPhotoEntries.length === 0 &&
            onboardingPhotos.length === 0 && (
              <div className="tech-photo-empty-box">
                <p>
                  No work photos uploaded yet. Click <strong>+ Upload Work Photo</strong> to display
                  your completed jobs here.
                </p>
              </div>
            )}
        </div>
      </div>

      {/* RIGHT SIDE: Google Map Coverage with Red Circles */}
      <div className="dash-categories-panel tech-coverage-panel">
        <div className="dash-categories-head">
          <div>
            <h2>Service Coverage Map</h2>
            <p className="tech-panel-sub">
              Red circles mark exact towns &amp; districts from your accepted &amp; worked jobs
            </p>
          </div>
          <span className="tech-coverage-legend">
            <span className="tech-red-dot" />
            Worked Areas
          </span>
        </div>

        <TechnicianCoverageMap
          businessName={myApplication?.businessName}
          homeDistrict={myApplication?.district}
          homeCity={myApplication?.city}
          acceptedJobs={acceptedJobs}
          workItems={workItems}
        />
      </div>
    </div>
  )
}
