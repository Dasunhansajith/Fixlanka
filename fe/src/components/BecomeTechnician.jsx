import { useEffect, useRef, useState } from 'react'
import partnerTech2 from '../assets/partner-tech-2.png'
import step01Personal from '../assets/step-01-personal.jpg'
import step02Professional from '../assets/step-02-professional.jpg'
import step03Services from '../assets/step-03-services.jpg'
import step04Verification from '../assets/step-04-verification.jpg'
import { buildProvinceMapFromLocations, DEFAULT_PROVINCE_DISTRICTS } from '../constants/locations'
import { getAuthToken } from '../utils/authStorage'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8082'

const SERVICE_CATEGORIES = [
  'Plumbing',
  'Electrical Services',
  'AC & Air Conditioning',
  'Carpentry',
  'Painting',
  'Masonry & Tiling',
  'Appliance Repair',
  'Construction & Renovation',
  'Cleaning Services',
  'Gardening & Landscaping',
  'Vehicle Services',
  'CCTV & Security Systems',
]

const WEEK_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

const STEP_SHOWCASE_IMAGES = [
  { step: 1, src: step01Personal, alt: 'Step 01 - Personal Details' },
  { step: 2, src: step02Professional, alt: 'Step 02 - Professional Details' },
  { step: 3, src: step03Services, alt: 'Step 03 - Services & Location' },
  { step: 4, src: step04Verification, alt: 'Step 04 - Verification' },
]

const STEPS = [
  { num: 1, key: '01', title: 'Personal Details' },
  { num: 2, key: '02', title: 'Professional Details' },
  { num: 3, key: '03', title: 'Services & Location' },
  { num: 4, key: '04', title: 'Verification' },
]

function stripMobilePrefix(raw) {
  if (!raw) return ''
  let digits = String(raw).replace(/\D/g, '')
  if (digits.startsWith('94') && digits.length > 9) digits = digits.slice(2)
  else if (digits.startsWith('0') && digits.length > 9) digits = digits.slice(1)
  return digits.slice(0, 9)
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

function compressImage(file, maxDim = 420) {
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

function BecomeTechnician({ user, onBack }) {
  const [step, setStep] = useState(1)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submittedApp, setSubmittedApp] = useState(null)
  const [showFormOverride, setShowFormOverride] = useState(false)

  // Step 01 - Personal Details (auto-filled from Account)
  const [profilePicture, setProfilePicture] = useState(user.avatarUrl || '')
  const [fullName, setFullName] = useState(user.fullName || '')
  const [mobileDigits, setMobileDigits] = useState(() => stripMobilePrefix(user.mobileNumber))
  const [email] = useState(user.email || '')
  const [nicNumber, setNicNumber] = useState(user.nicNumber || '')

  // Step 02 - Professional Details
  const [businessName, setBusinessName] = useState('')
  const [technicianPhoto, setTechnicianPhoto] = useState(user.avatarUrl || '')
  const [experienceYears, setExperienceYears] = useState('')
  const [description, setDescription] = useState('')
  const [skills, setSkills] = useState('')

  // Step 03 - Services & Location
  const [availableCategories, setAvailableCategories] = useState(SERVICE_CATEGORIES)
  const [provinceDistricts, setProvinceDistricts] = useState(DEFAULT_PROVINCE_DISTRICTS)
  const [serviceCategories, setServiceCategories] = useState([])
  const [province, setProvince] = useState(user.province || '')
  const [district, setDistrict] = useState(user.district || '')
  const [city, setCity] = useState('')
  const [selectedDays, setSelectedDays] = useState(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'])
  const [availabilityHours, setAvailabilityHours] = useState('08:00 AM - 06:00 PM')

  // Step 04 - Verification
  const [nicDocumentName, setNicDocumentName] = useState('')
  const [nicDocumentData, setNicDocumentData] = useState('')
  const [certificates, setCertificates] = useState([])
  const [workPhotos, setWorkPhotos] = useState([])
  const [acceptedTerms, setAcceptedTerms] = useState(false)

  const profilePicRef = useRef(null)
  const techPhotoRef = useRef(null)
  const nicDocRef = useRef(null)
  const certRef = useRef(null)
  const workPhotosRef = useRef(null)

  useEffect(() => {
    const token = getAuthToken()
    if (!token) return
    fetch(`${API_BASE_URL}/api/technician/my-application`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => (res.status === 200 ? res.json() : null))
      .then((data) => {
        if (data) setSubmittedApp(data)
      })
      .catch(() => {})
  }, [])

  const availableDistricts = province ? provinceDistricts[province] || [] : []

  const handleMobileChange = (e) => {
    let digits = e.target.value.replace(/\D/g, '')
    if (digits.startsWith('94') && digits.length > 9) digits = digits.slice(2)
    else if (digits.startsWith('0') && digits.length > 9) digits = digits.slice(1)
    setMobileDigits(digits.slice(0, 9))
  }

  const handleSingleImageUpload = async (e, setter) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file || !file.type.startsWith('image/')) {
      setError('Please choose a valid image file.')
      return
    }
    setError('')
    const dataUrl = await compressImage(file, 360)
    setter(dataUrl)
  }

  const handleNicDocUpload = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setError('')
    setNicDocumentName(file.name)
    if (file.type.startsWith('image/')) {
      const compressed = await compressImage(file, 640)
      setNicDocumentData(`${file.name}::${compressed}`)
    } else {
      setNicDocumentData(`${file.name}::document-attached`)
    }
  }

  const handleCertificatesUpload = (e) => {
    const files = Array.from(e.target.files || [])
    e.target.value = ''
    if (!files.length) return
    setCertificates((prev) => {
      const next = [...prev]
      files.forEach((f) => {
        if (!next.includes(f.name)) next.push(f.name)
      })
      return next.slice(0, 5)
    })
  }

  const handleWorkPhotosUpload = async (e) => {
    const files = Array.from(e.target.files || []).filter((f) => f.type.startsWith('image/'))
    e.target.value = ''
    if (!files.length) return
    const compressed = await Promise.all(files.slice(0, 6).map((f) => compressImage(f, 440)))
    setWorkPhotos((prev) => [...prev, ...compressed].slice(0, 6))
  }

  useEffect(() => {
    let active = true
    Promise.all([
      fetch(`${API_BASE_URL}/api/categories`).then((res) => (res.ok ? res.json() : null)),
      fetch(`${API_BASE_URL}/api/locations`).then((res) => (res.ok ? res.json() : null)),
    ])
      .then(([catRows, locRows]) => {
        if (!active) return
        if (Array.isArray(catRows) && catRows.length > 0) {
          setAvailableCategories(catRows.map((c) => c.name))
        }
        if (Array.isArray(locRows)) {
          setProvinceDistricts(buildProvinceMapFromLocations(locRows))
        }
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  const toggleCategory = (cat) => {
    setServiceCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    )
  }

  const toggleDay = (day) => {
    setSelectedDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    )
  }

  const validateStep = (targetStep) => {
    setError('')
    if (targetStep === 1) {
      if (!fullName.trim()) return 'Full Name is required.'
      if (!/^[1-9]\d{8}$/.test(mobileDigits)) {
        return 'Enter a valid 9-digit Sri Lankan mobile number after +94.'
      }
      if (!/^([0-9]{9}[vVxX]|[0-9]{12})$/.test(nicNumber.trim())) {
        return 'Enter a valid Sri Lankan NIC number (e.g., 199912345678 or 991234567V).'
      }
    }
    if (targetStep === 2) {
      if (!businessName.trim()) return 'Business / Service Name is required.'
      if (experienceYears === '' || Number(experienceYears) < 0) {
        return 'Experience (Years) is required.'
      }
      if (!description.trim()) return 'Professional Description is required.'
      if (!skills.trim()) return 'Skills & Qualifications are required.'
    }
    if (targetStep === 3) {
      if (serviceCategories.length === 0) return 'Select at least one Service Category.'
      if (!province) return 'Province is required.'
      if (!district) return 'District is required.'
      if (selectedDays.length === 0) return 'Select at least one available day.'
    }
    if (targetStep === 4) {
      if (!nicDocumentData) return 'NIC / Identity Document upload is required.'
      if (!acceptedTerms) return 'You must agree to the Terms & Conditions.'
    }
    return ''
  }

  const goNext = () => {
    const err = validateStep(step)
    if (err) {
      setError(err)
      return
    }
    setStep((s) => Math.min(4, s + 1))
  }

  const handleStepClick = (target) => {
    if (target <= step) {
      setError('')
      setStep(target)
      return
    }
    // Validate intermediate steps before jumping forward
    for (let s = step; s < target; s += 1) {
      const err = validateStep(s)
      if (err) {
        setError(err)
        return
      }
    }
    setStep(target)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const err = validateStep(4)
    if (err) {
      setError(err)
      return
    }
    const token = getAuthToken()
    if (!token) return

    setSubmitting(true)
    setError('')
    try {
      const res = await fetch(`${API_BASE_URL}/api/technician/apply`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          profilePicture,
          fullName: fullName.trim(),
          mobileNumber: `+94${mobileDigits}`,
          email: email.trim(),
          nicNumber: nicNumber.trim().toUpperCase(),
          businessName: businessName.trim(),
          technicianPhoto,
          experienceYears: Number(experienceYears),
          description: description.trim(),
          skills: skills.trim(),
          serviceCategories,
          subcategories: [],
          province,
          district,
          city: city.trim(),
          serviceAreas: '',
          availability: `${selectedDays.join(', ')} (${availabilityHours})`,
          nicDocument: nicDocumentData,
          certificates,
          workPhotos,
          acceptedTerms,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        throw new Error(data.message || 'Could not submit application.')
      }
      setSubmittedApp(data)
      setShowFormOverride(false)
    } catch (submitErr) {
      setError(submitErr.message || 'Failed to submit technician application.')
    } finally {
      setSubmitting(false)
    }
  }

  const currentShowcase = STEP_SHOWCASE_IMAGES[step - 1] || STEP_SHOWCASE_IMAGES[0]

  if (submittedApp && !showFormOverride) {
    return (
      <section className="dash-section">
        <div className="tech-top-bar">
          <button type="button" className="tech-back-btn" onClick={onBack}>
            &larr; Back to Home
          </button>
        </div>

        <div className="tech-success-panel">
          <div className="tech-success-copy">
            <span className="dash-card-pill green">Status: {submittedApp.status}</span>
            <h1>Application Submitted!</h1>
            <p>
              Thank you, <strong>{submittedApp.fullName}</strong>. Your technician application for{' '}
              <strong>{submittedApp.businessName}</strong> is currently under review by the FixLanka
              team.
            </p>

            <div className="tech-summary-grid">
              <div className="tech-summary-item">
                <span>Categories</span>
                <strong>{submittedApp.serviceCategories?.join(', ')}</strong>
              </div>
              <div className="tech-summary-item">
                <span>Location</span>
                <strong>
                  {[submittedApp.city, submittedApp.district].filter(Boolean).join(', ')} ({submittedApp.province})
                </strong>
              </div>
              <div className="tech-summary-item">
                <span>Contact</span>
                <strong>{submittedApp.mobileNumber}</strong>
              </div>
              <div className="tech-summary-item">
                <span>Availability</span>
                <strong>{submittedApp.availability}</strong>
              </div>
            </div>

            <div className="tech-success-actions">
              <button type="button" className="tech-btn-primary" onClick={onBack}>
                Return to Home
              </button>
              <button
                type="button"
                className="tech-btn-ghost"
                onClick={() => setShowFormOverride(true)}
              >
                Submit Another Application
              </button>
            </div>
          </div>

          <div className="tech-success-art">
            <img src={partnerTech2} alt="FixLanka Partner Technician" />
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="dash-section tech-wizard-section">
      {/* Compact Header + Back Button + 4-Step Progress Bar */}
      <div className="tech-header-card">
        <div className="tech-header-top">
          <div className="tech-header-copy">
            <span className="tech-eyebrow">FIXLANKA PARTNER ONBOARDING</span>
            <h1>Become a Technician</h1>
            <p>Join FixLanka and connect with customers across Sri Lanka.</p>
          </div>
          <button type="button" className="tech-back-btn" onClick={onBack}>
            &larr; Back to Home
          </button>
        </div>

        <div className="tech-stepper" role="tablist" aria-label="Application steps">
          {STEPS.map((item) => {
            const isCurrent = step === item.num
            const isDone = step > item.num
            return (
              <button
                key={item.num}
                type="button"
                className={`tech-step-pill ${isCurrent ? 'active' : ''} ${isDone ? 'done' : ''}`}
                onClick={() => handleStepClick(item.num)}
              >
                <span className="tech-step-num">{isDone ? '✓' : item.key}</span>
                <span className="tech-step-label">
                  <small>Step {item.key}</small>
                  <strong>{item.title}</strong>
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Main Wizard Split: Left Form + Right 3D Technician Showcase */}
      <div className="tech-wizard-grid">
        <form className="tech-form-card" onSubmit={handleSubmit}>
          {error && (
            <div className="acc-alert error" role="alert">
              {error}
            </div>
          )}

          {/* STEP 01 */}
          {step === 1 && (
            <div className="tech-step-body">
              <div className="tech-step-head">
                <div>
                  <span className="tech-step-tag">Step 01 – Personal Details</span>
                  <h2>Personal Information</h2>
                </div>
                <span className="tech-autofill-badge">
                  දැනට Account එකේ තියෙන තොරතුරු ස්වයංක්‍රීයව පුරවමු
                </span>
              </div>

              <div className="acc-photo-row">
                {profilePicture ? (
                  <img className="acc-avatar-preview" src={profilePicture} alt={fullName} />
                ) : (
                  <div className="acc-avatar-preview">
                    {(fullName || 'U').charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="acc-photo-info">
                  <span className="acc-photo-title">Profile Picture</span>
                  <div className="acc-photo-actions">
                    <input
                      ref={profilePicRef}
                      type="file"
                      accept="image/*"
                      hidden
                      onChange={(e) => handleSingleImageUpload(e, setProfilePicture)}
                    />
                    <button
                      type="button"
                      className="acc-btn-secondary"
                      onClick={() => profilePicRef.current?.click()}
                    >
                      Upload / Change Photo
                    </button>
                    {profilePicture && (
                      <button
                        type="button"
                        className="acc-btn-danger-ghost"
                        onClick={() => setProfilePicture('')}
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="acc-form-grid">
                <div className="acc-field">
                  <label htmlFor="techFullName">Full Name</label>
                  <input
                    id="techFullName"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Full name"
                    required
                  />
                </div>

                <div className="acc-field">
                  <label htmlFor="techMobile">Mobile Number</label>
                  <div className="acc-phone-group">
                    <span className="acc-phone-prefix">
                      <SriLankaFlag />
                      <span>+94</span>
                    </span>
                    <input
                      id="techMobile"
                      type="tel"
                      inputMode="numeric"
                      value={mobileDigits}
                      onChange={handleMobileChange}
                      placeholder="77 123 4567"
                      maxLength={9}
                      required
                    />
                  </div>
                </div>

                <div className="acc-field">
                  <label htmlFor="techEmail">Email Address</label>
                  <input id="techEmail" type="email" value={email} readOnly className="acc-readonly" />
                </div>

                <div className="acc-field">
                  <label htmlFor="techNic">NIC Number</label>
                  <input
                    id="techNic"
                    type="text"
                    value={nicNumber}
                    onChange={(e) => setNicNumber(e.target.value.toUpperCase())}
                    placeholder="NIC number"
                    maxLength={12}
                    required
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 02 */}
          {step === 2 && (
            <div className="tech-step-body">
              <div className="tech-step-head">
                <div>
                  <span className="tech-step-tag">Step 02 – Professional Details</span>
                  <h2>Your Work &amp; Expertise</h2>
                </div>
              </div>

              <div className="acc-photo-row">
                {technicianPhoto ? (
                  <img className="acc-avatar-preview" src={technicianPhoto} alt="Technician" />
                ) : (
                  <div className="acc-avatar-preview">P</div>
                )}
                <div className="acc-photo-info">
                  <span className="acc-photo-title">Technician Profile Photo</span>
                  <div className="acc-photo-actions">
                    <input
                      ref={techPhotoRef}
                      type="file"
                      accept="image/*"
                      hidden
                      onChange={(e) => handleSingleImageUpload(e, setTechnicianPhoto)}
                    />
                    <button
                      type="button"
                      className="acc-btn-secondary"
                      onClick={() => techPhotoRef.current?.click()}
                    >
                      Upload Technician Photo
                    </button>
                  </div>
                </div>
              </div>

              <div className="acc-form-grid">
                <div className="acc-field">
                  <label htmlFor="techBusiness">Business / Service Name</label>
                  <input
                    id="techBusiness"
                    type="text"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="e.g. Lanka Pro Electricals"
                    required
                  />
                </div>

                <div className="acc-field">
                  <label htmlFor="techExp">Experience (Years)</label>
                  <input
                    id="techExp"
                    type="number"
                    min="0"
                    max="60"
                    value={experienceYears}
                    onChange={(e) => setExperienceYears(e.target.value)}
                    placeholder="e.g. 5"
                    required
                  />
                </div>

                <div className="acc-field tech-span-2">
                  <label htmlFor="techDesc">Professional Description</label>
                  <textarea
                    id="techDesc"
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe your experience, tools, and service quality..."
                    required
                  />
                </div>

                <div className="acc-field tech-span-2">
                  <label htmlFor="techSkills">Skills &amp; Qualifications</label>
                  <input
                    id="techSkills"
                    type="text"
                    value={skills}
                    onChange={(e) => setSkills(e.target.value)}
                    placeholder="e.g. NVQ Level 4, Residential Wiring, Fault Diagnostics"
                    required
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 03 */}
          {step === 3 && (
            <div className="tech-step-body">
              <div className="tech-step-head">
                <div>
                  <span className="tech-step-tag">Step 03 – Services &amp; Location</span>
                  <h2>Where &amp; What You Serve</h2>
                </div>
              </div>

              <div className="tech-chip-section">
                <div className="tech-label-row">
                  <label className="tech-group-label">Select Service Categories</label>
                  <span className="tech-count-badge">
                    {serviceCategories.length} selected
                  </span>
                </div>
                <div className="tech-cat-grid">
                  {availableCategories.map((cat) => {
                    const active = serviceCategories.includes(cat)
                    return (
                      <button
                        key={cat}
                        type="button"
                        className={`tech-cat-btn ${active ? 'active' : ''}`}
                        onClick={() => toggleCategory(cat)}
                      >
                        <span className="tech-cat-check">{active ? '✓' : ''}</span>
                        <span>{cat}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="acc-form-grid">
                <div className="acc-field">
                  <label htmlFor="techProvince">Province</label>
                  <select
                    id="techProvince"
                    value={province}
                    onChange={(e) => {
                      setProvince(e.target.value)
                      setDistrict('')
                    }}
                    required
                  >
                    <option value="">Select Province</option>
                    {Object.keys(provinceDistricts).map((prov) => (
                      <option key={prov} value={prov}>
                        {prov}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="acc-field">
                  <label htmlFor="techDistrict">District</label>
                  <select
                    id="techDistrict"
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    disabled={!province}
                    required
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
                  <label htmlFor="techCity">City / Town (Optional)</label>
                  <input
                    id="techCity"
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Nugegoda"
                  />
                </div>
              </div>

              <div className="tech-chip-section">
                <label className="tech-group-label">Availability</label>
                <div className="tech-availability-row">
                  <div className="tech-days-wrap">
                    {WEEK_DAYS.map((day) => (
                      <button
                        key={day}
                        type="button"
                        className={`tech-day-btn ${selectedDays.includes(day) ? 'active' : ''}`}
                        onClick={() => toggleDay(day)}
                      >
                        {day}
                      </button>
                    ))}
                  </div>
                  <select
                    className="tech-hours-select"
                    value={availabilityHours}
                    onChange={(e) => setAvailabilityHours(e.target.value)}
                  >
                    <option value="08:00 AM - 06:00 PM">08:00 AM - 06:00 PM</option>
                    <option value="07:00 AM - 09:00 PM">07:00 AM - 09:00 PM</option>
                    <option value="24/7 Emergency Service">24/7 Emergency Service</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* STEP 04 */}
          {step === 4 && (
            <div className="tech-step-body">
              <div className="tech-step-head">
                <div>
                  <span className="tech-step-tag">Step 04 – Verification</span>
                  <h2>Documents &amp; Work Samples</h2>
                </div>
              </div>

              <div className="tech-upload-list">
                <div className="tech-upload-box">
                  <div>
                    <strong>NIC / Identity Document Upload *</strong>
                    <small>
                      {nicDocumentName ? `Uploaded: ${nicDocumentName}` : 'Upload front/back NIC image or PDF'}
                    </small>
                  </div>
                  <input
                    ref={nicDocRef}
                    type="file"
                    accept="image/*,.pdf"
                    hidden
                    onChange={handleNicDocUpload}
                  />
                  <button
                    type="button"
                    className="acc-btn-secondary"
                    onClick={() => nicDocRef.current?.click()}
                  >
                    {nicDocumentName ? 'Change File' : 'Upload NIC'}
                  </button>
                </div>

                <div className="tech-upload-box">
                  <div>
                    <strong>Professional Certificates (Optional)</strong>
                    <small>
                      {certificates.length > 0
                        ? certificates.join(', ')
                        : 'NVQ, trade certificates, or training credentials'}
                    </small>
                  </div>
                  <input
                    ref={certRef}
                    type="file"
                    accept="image/*,.pdf"
                    multiple
                    hidden
                    onChange={handleCertificatesUpload}
                  />
                  <button
                    type="button"
                    className="acc-btn-secondary"
                    onClick={() => certRef.current?.click()}
                  >
                    Add Certificates
                  </button>
                </div>

                <div className="tech-upload-box column">
                  <div className="tech-upload-box-head">
                    <div>
                      <strong>Previous Work Photos</strong>
                      <small>Showcase up to 6 photos of your past repairs or projects</small>
                    </div>
                    <input
                      ref={workPhotosRef}
                      type="file"
                      accept="image/*"
                      multiple
                      hidden
                      onChange={handleWorkPhotosUpload}
                    />
                    <button
                      type="button"
                      className="acc-btn-secondary"
                      onClick={() => workPhotosRef.current?.click()}
                    >
                      Add Work Photos
                    </button>
                  </div>

                  {workPhotos.length > 0 && (
                    <div className="tech-work-gallery">
                      {workPhotos.map((src, idx) => (
                        <div key={idx} className="tech-work-thumb">
                          <img src={src} alt={`Work sample ${idx + 1}`} />
                          <button
                            type="button"
                            aria-label="Remove photo"
                            onClick={() =>
                              setWorkPhotos((prev) => prev.filter((_, i) => i !== idx))
                            }
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <label className="terms-check tech-terms" htmlFor="techTerms">
                <input
                  id="techTerms"
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                />
                <span>
                  I agree to FixLanka’s Technician Terms &amp; Conditions and confirm all submitted
                  information is accurate.
                </span>
              </label>
            </div>
          )}

          {/* Step Navigation Footer */}
          <div className="tech-nav-footer">
            {step > 1 ? (
              <button
                type="button"
                className="tech-btn-ghost"
                onClick={() => {
                  setError('')
                  setStep((s) => s - 1)
                }}
              >
                &larr; Previous
              </button>
            ) : (
              <span />
            )}

            {step < 4 ? (
              <button type="button" className="tech-btn-primary" onClick={goNext}>
                Next Step &rarr;
              </button>
            ) : (
              <button type="submit" className="tech-btn-submit" disabled={submitting}>
                {submitting ? 'Submitting...' : 'Submit Application'}
              </button>
            )}
          </div>
        </form>

        {/* Right Showcase Panel using Step 01-04 3D Illustrations */}
        <aside className="tech-showcase-card" aria-label="Technician onboarding preview">
          <div className="tech-showcase-badge">Step 0{step} of 04</div>
          <div className="tech-showcase-img-wrap">
            <img src={currentShowcase.src} alt={currentShowcase.alt} />
          </div>
          <h3>Grow with FixLanka</h3>
          <p>
            Receive verified repair requests across Sri Lanka, showcase your skills, and build
            your trusted pro profile.
          </p>
          <div className="tech-showcase-thumbs">
            {STEP_SHOWCASE_IMAGES.map((item) => (
              <img
                key={item.step}
                src={item.src}
                alt={item.alt}
                className={step === item.step ? 'active' : ''}
              />
            ))}
          </div>
        </aside>
      </div>
    </section>
  )
}

export default BecomeTechnician
