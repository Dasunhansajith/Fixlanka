import { useCallback, useEffect, useRef, useState } from 'react'
import techniciansImg from './assets/technicians.png'
import logoWhite from './assets/fixlanka-logo-white.png'
import logoNavy from './assets/fixlanka-logo-navy.png'
import loadingSplashVideo from './assets/loading-splash.mp4'
import TechniciansWorkingAnimation from './components/TechniciansWorkingAnimation'
import Dashboard from './components/Dashboard'
import AdminDashboard from './components/AdminDashboard'
import { clearAuthToken, getAuthToken, setAuthToken } from './utils/authStorage'
import './App.css'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8082'
const GOOGLE_CLIENT_ID = (import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim()

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  )
}

function SriLankaFlag() {
  return (
    <svg width="24" height="16" viewBox="0 0 24 16" aria-hidden="true" className="sl-flag">
      <rect width="24" height="16" rx="2" fill="#F4A62A" />
      <rect x="1.2" y="1.2" width="3.1" height="13.6" fill="#16A36A" />
      <rect x="4.3" y="1.2" width="3.1" height="13.6" fill="#EA580C" />
      <rect x="8.2" y="1.2" width="14.6" height="13.6" fill="#881337" />
      <circle cx="15.5" cy="8" r="3" fill="#F4A62A" />
      <circle cx="9.6" cy="2.6" r="0.7" fill="#F4A62A" />
      <circle cx="21.4" cy="2.6" r="0.7" fill="#F4A62A" />
      <circle cx="9.6" cy="13.4" r="0.7" fill="#F4A62A" />
      <circle cx="21.4" cy="13.4" r="0.7" fill="#F4A62A" />
    </svg>
  )
}

function App() {
  const [mode, setMode] = useState('login')
  const [fullName, setFullName] = useState('')
  const [mobileNumber, setMobileNumber] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [acceptTerms, setAcceptTerms] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [notice, setNotice] = useState(null)
  const [user, setUser] = useState(null)
  const [googleReady, setGoogleReady] = useState(false)
  const [splashStage, setSplashStage] = useState('visible')
  const googleBtnRef = useRef(null)

  useEffect(() => {
    const fadeTimer = setTimeout(() => setSplashStage('fading'), 2600)
    const doneTimer = setTimeout(() => setSplashStage('done'), 3000)
    return () => {
      clearTimeout(fadeTimer)
      clearTimeout(doneTimer)
    }
  }, [])

  const resetForm = useCallback(() => {
    setFullName('')
    setMobileNumber('')
    setEmail('')
    setPassword('')
    setConfirmPassword('')
    setAcceptTerms(false)
    setShowPassword(false)
    setShowConfirmPassword(false)
  }, [])

  const handleAuthSuccess = useCallback(
    (data) => {
      setAuthToken(data.token)
      setUser(data.user)
      setNotice(null)
      resetForm()
    },
    [resetForm]
  )

  const handleGoogleCredential = useCallback(
    async (response) => {
      if (!response?.credential) return
      setLoading(true)
      setNotice(null)
      try {
        const res = await fetch(`${API_BASE_URL}/api/auth/google`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ credential: response.credential }),
        })
        const data = await res.json().catch(() => ({}))
        if (!res.ok) {
          throw new Error(data.message || 'Google authentication failed.')
        }
        handleAuthSuccess(data)
      } catch (err) {
        setNotice({
          type: 'error',
          text: err.message || 'Unable to sign in with Google.',
        })
      } finally {
        setLoading(false)
      }
    },
    [handleAuthSuccess]
  )

  useEffect(() => {
    const savedToken = getAuthToken()
    if (!savedToken) return

    let active = true
    fetch(`${API_BASE_URL}/api/auth/me`, {
      headers: { Authorization: `Bearer ${savedToken}` },
    })
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((userData) => {
        if (active) setUser(userData)
      })
      .catch(() => {
        clearAuthToken()
      })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID || user) return

    const renderGoogleBtn = () => {
      if (!window.google?.accounts?.id || !googleBtnRef.current) return false
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: handleGoogleCredential,
      })
      googleBtnRef.current.innerHTML = ''
      const containerWidth = googleBtnRef.current.parentElement?.clientWidth || 354
      const buttonWidth = Math.max(220, Math.min(370, containerWidth))
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: 'outline',
        size: 'large',
        width: buttonWidth,
        text: mode === 'signup' ? 'signup_with' : 'signin_with',
        shape: 'rectangular',
      })
      setGoogleReady(true)
      return true
    }

    if (!renderGoogleBtn()) {
      const interval = setInterval(() => {
        if (renderGoogleBtn()) clearInterval(interval)
      }, 250)
      return () => clearInterval(interval)
    }

    const handleResize = () => renderGoogleBtn()
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [mode, user, handleGoogleCredential])

  const switchMode = (nextMode) => {
    setMode(nextMode)
    setNotice(null)
    resetForm()
  }

  const handleMobileChange = (e) => {
    let digits = e.target.value.replace(/\D/g, '')
    if (digits.startsWith('94') && digits.length > 9) {
      digits = digits.slice(2)
    } else if (digits.startsWith('0') && digits.length > 9) {
      digits = digits.slice(1)
    }
    setMobileNumber(digits.slice(0, 9))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setNotice(null)

    if (mode === 'signup') {
      if (!/^[1-9]\d{8}$/.test(mobileNumber)) {
        setNotice({
          type: 'error',
          text: 'Enter a valid 9-digit Sri Lankan mobile number after +94 (e.g., 771234567).',
        })
        return
      }
      if (password !== confirmPassword) {
        setNotice({
          type: 'error',
          text: 'Passwords do not match.',
        })
        return
      }
      if (!acceptTerms) {
        setNotice({
          type: 'error',
          text: 'You must agree to the Terms & Privacy Policy.',
        })
        return
      }
    }

    setLoading(true)

    const endpoint = mode === 'signup' ? '/api/auth/register' : '/api/auth/login'
    const payload =
      mode === 'signup'
        ? {
            fullName: fullName.trim(),
            mobileNumber: `+94${mobileNumber}`,
            email: email.trim(),
            password,
            confirmPassword,
            acceptTerms,
          }
        : { email: email.trim(), password }

    try {
      const res = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        throw new Error(data.message || 'Authentication failed.')
      }
      handleAuthSuccess(data)
    } catch (err) {
      const isNetworkError = err instanceof TypeError
      setNotice({
        type: 'error',
        text: isNetworkError
          ? `Cannot reach backend at ${API_BASE_URL}. Make sure Spring Boot is running.`
          : err.message,
      })
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    const token = getAuthToken()
    if (token) {
      fetch(`${API_BASE_URL}/api/auth/offline`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {})
    }
    clearAuthToken()
    setUser(null)
    setMode('login')
    setNotice(null)
    setGoogleReady(false)
    resetForm()
  }

  const splashOverlay = splashStage !== 'done' && (
    <div
      className={`splash-screen ${splashStage === 'fading' ? 'fading' : ''}`}
      role="status"
      aria-label="Loading FixLanka"
    >
      <video
        className="splash-video"
        src={loadingSplashVideo}
        autoPlay
        muted
        playsInline
        loop
        preload="auto"
      />
      <div className="splash-wordmark">
        FIX<span>LANKA</span>
      </div>
      <div className="splash-progress-track" aria-hidden="true">
        <div className="splash-progress-fill" />
      </div>
    </div>
  )

  if (user) {
    if (user.role === 'ADMIN') {
      return (
        <>
          {splashOverlay}
          <AdminDashboard user={user} onLogout={handleLogout} />
        </>
      )
    }
    return (
      <>
        {splashOverlay}
        <Dashboard user={user} onLogout={handleLogout} onUserUpdate={setUser} />
      </>
    )
  }

  return (
    <>
      {splashOverlay}
      <div className="page-shell">
      {/* Curved Navy Blue Backdrop sweeping past bottom-left of the Sign-in card */}
      <div className="hero-backdrop" aria-hidden="true">
        <svg
          className="hero-curve-svg"
          viewBox="0 0 1440 680"
          preserveAspectRatio="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="fixlankaNavyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#123b63" />
              <stop offset="60%" stopColor="#174c7e" />
              <stop offset="100%" stopColor="#0c2a48" />
            </linearGradient>
            <radialGradient id="fixlankaAmberGlow" cx="35%" cy="18%" r="45%">
              <stop offset="0%" stopColor="#f4a62a" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#f4a62a" stopOpacity="0" />
            </radialGradient>
          </defs>
          <path
            d="M 0 0 L 1440 0 L 1440 530 C 1220 620, 1010 660, 825 636 C 655 612, 575 408, 325 392 C 175 382, 75 398, 0 392 Z"
            fill="url(#fixlankaNavyGrad)"
          />
          <path
            d="M 0 0 L 1440 0 L 1440 530 C 1220 620, 1010 660, 825 636 C 655 612, 575 408, 325 392 C 175 382, 75 398, 0 392 Z"
            fill="url(#fixlankaAmberGlow)"
          />
        </svg>
      </div>

      <div className="layout-container">
        <header className="top-nav">
          <a href="#top" className="brand-link" onClick={(e) => e.preventDefault()}>
            <div className="brand-logo-wrap">
              <img src={logoWhite} alt="FixLanka logo" />
            </div>
            <span className="brand-wordmark">
              FIX<span>LANKA</span>
            </span>
          </a>

          <div className="mobile-top-circle" aria-hidden="true">
            <img src={techniciansImg} alt="" />
          </div>
        </header>

        <main className="main-grid">
          {/* Left Column on Desktop / Second on Mobile */}
          <div className="left-column">
            <section className="hero-content-row">
              <div className="hero-copy">
                <h1 className="hero-headline">
                  <span className="hero-highlight">SRI LANKA’S 1ST</span>
                  <span className="hero-headline-main">SMART REPAIR EXPERIENCE</span>
                </h1>
                <p className="hero-description">
                  Verified plumbers, electricians &amp; mechanics across the island in minutes.
                </p>
              </div>

              <div className="hero-circle">
                <img src={techniciansImg} alt="FixLanka technicians" />
              </div>
            </section>

            <section className="bottom-section">
              <TechniciansWorkingAnimation />
            </section>
          </div>

          {/* Right Column on Desktop / First on Mobile */}
          <section className="right-column">
            <div className={`auth-card ${mode === 'signup' ? 'auth-card--signup' : ''}`}>
              <div className="card-header">
                <div>
                  <p className="card-kicker">
                    <img className="card-kicker-logo" src={logoNavy} alt="" />
                    Welcome to <strong>FIXLANKA</strong>
                  </p>
                  <h2 className="card-title">
                    {mode === 'signup' ? 'Sign up' : 'Sign in'}
                  </h2>
                </div>
              </div>

                  <div className="google-section">
                    <div className="google-gsi-box">
                      <div ref={googleBtnRef} />
                      {!googleReady && (
                        <button type="button" className="google-fallback-btn" disabled>
                          <GoogleIcon />
                          {mode === 'signup' ? 'Sign up with Google' : 'Sign in with Google'}
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="divider">or continue with email</div>

                  {notice && (
                    <div className={`auth-alert ${notice.type}`} role="alert">
                      {notice.text}
                    </div>
                  )}

                  <form className="auth-form" onSubmit={handleSubmit}>
                    {mode === 'signup' && (
                      <>
                        <div className="field">
                          <label htmlFor="fullName">Full Name</label>
                          <input
                            id="fullName"
                            type="text"
                            placeholder="Kamal Perera"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            required
                          />
                        </div>

                        <div className="field">
                          <label htmlFor="mobileNumber">Mobile Number</label>
                          <div className="phone-input-group">
                            <span className="phone-prefix">
                              <SriLankaFlag />
                              <span>+94</span>
                            </span>
                            <input
                              id="mobileNumber"
                              type="tel"
                              inputMode="numeric"
                              placeholder="77 123 4567"
                              value={mobileNumber}
                              onChange={handleMobileChange}
                              maxLength={9}
                              required
                            />
                          </div>
                        </div>
                      </>
                    )}

                    <div className="field">
                      <label htmlFor="email">
                        {mode === 'signup' ? 'Email' : 'Enter your email address'}
                      </label>
                      <input
                        id="email"
                        type="email"
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                    </div>

                    {mode === 'signup' ? (
                      <>
                        <div className="field-row">
                          <div className="field">
                            <label htmlFor="password">Password</label>
                            <div className="password-wrap">
                              <input
                                id="password"
                                type={showPassword ? 'text' : 'password'}
                                placeholder="Min 6 chars"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                minLength={6}
                                required
                              />
                              <button
                                type="button"
                                className="toggle-password"
                                onClick={() => setShowPassword((prev) => !prev)}
                              >
                                {showPassword ? 'Hide' : 'Show'}
                              </button>
                            </div>
                          </div>

                          <div className="field">
                            <label htmlFor="confirmPassword">Confirm Password</label>
                            <div className="password-wrap">
                              <input
                                id="confirmPassword"
                                type={showConfirmPassword ? 'text' : 'password'}
                                placeholder="Re-enter"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                minLength={6}
                                required
                              />
                              <button
                                type="button"
                                className="toggle-password"
                                onClick={() => setShowConfirmPassword((prev) => !prev)}
                              >
                                {showConfirmPassword ? 'Hide' : 'Show'}
                              </button>
                            </div>
                          </div>
                        </div>

                        <label className="terms-check" htmlFor="acceptTerms">
                          <input
                            id="acceptTerms"
                            type="checkbox"
                            checked={acceptTerms}
                            onChange={(e) => setAcceptTerms(e.target.checked)}
                            required
                          />
                          <span>
                            I agree to the{' '}
                            <button
                              type="button"
                              className="terms-link"
                              onClick={() =>
                                setNotice({
                                  type: 'info',
                                  text: 'By signing up, you agree to FixLanka Terms of Service and Privacy Policy for account and booking management.',
                                })
                              }
                            >
                              Terms &amp; Privacy
                            </button>
                          </span>
                        </label>
                      </>
                    ) : (
                      <div className="field">
                        <label htmlFor="password">Enter your Password</label>
                        <div className="password-wrap">
                          <input
                            id="password"
                            type={showPassword ? 'text' : 'password'}
                            placeholder="Password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                          />
                          <button
                            type="button"
                            className="toggle-password"
                            onClick={() => setShowPassword((prev) => !prev)}
                          >
                            {showPassword ? 'Hide' : 'Show'}
                          </button>
                        </div>
                      </div>
                    )}

                    <button type="submit" className="primary-btn" disabled={loading}>
                      {loading
                        ? 'Please wait...'
                        : mode === 'signup'
                          ? 'Sign up'
                          : 'Sign in'}
                    </button>
                  </form>

                  <div className="card-footer-switch">
                    <span>{mode === 'signup' ? 'Have an Account ?' : 'No Account ?'}</span>
                    <button
                      type="button"
                      className="switch-btn"
                      onClick={() => switchMode(mode === 'signup' ? 'login' : 'signup')}
                    >
                      {mode === 'signup' ? 'Sign in' : 'Sign up'}
                    </button>
                  </div>
            </div>
          </section>
        </main>
      </div>

      <div className="bottom-chevron-strip" aria-hidden="true">
        <svg className="bottom-chevron-svg" width="100%" height="18" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="blueChevronTile" width="32" height="18" patternUnits="userSpaceOnUse">
              <rect width="32" height="18" fill="#123b63" />
              <polygon points="0,0 15,0 24,9 15,18 0,18 9,9" fill="#ffff" />
            </pattern>
          </defs>
          <rect width="100%" height="18" fill="url(#blueChevronTile)" />
        </svg>
      </div>
    </div>
    </>
  )
}

export default App
