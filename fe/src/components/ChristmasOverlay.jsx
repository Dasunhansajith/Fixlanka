import { useEffect, useRef, useState } from 'react'
import santaSleighImg from '../assets/santa-sleigh.png'
import './ChristmasOverlay.css'

const SANTA_INTERVAL_MS = 60_000
const SANTA_INITIAL_DELAY_MS = 4_500
const SANTA_FLIGHT_DURATION_MS = 8_200

function isChristmasSeasonActive() {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Colombo',
      month: 'numeric',
      day: 'numeric',
    }).formatToParts(new Date())
    const month = Number(parts.find((p) => p.type === 'month')?.value)
    const day = Number(parts.find((p) => p.type === 'day')?.value)
    return month === 12 || (month === 1 && day === 1)
  } catch {
    const now = new Date()
    return now.getMonth() === 11 || (now.getMonth() === 0 && now.getDate() === 1)
  }
}

function ChristmasOverlay() {
  const [seasonActive, setSeasonActive] = useState(isChristmasSeasonActive)
  const [santaFlightId, setSantaFlightId] = useState(0)
  const [santaFlying, setSantaFlying] = useState(false)
  const canvasRef = useRef(null)

  // Re-check date every minute so it auto-disables after January 1 (Asia/Colombo)
  useEffect(() => {
    const timer = setInterval(() => {
      setSeasonActive(isChristmasSeasonActive())
    }, SANTA_INTERVAL_MS)
    return () => clearInterval(timer)
  }, [])

  // Gentle falling snow canvas (visible over both dark navy banners & white surfaces)
  useEffect(() => {
    if (!seasonActive) return
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return
    }
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = window.innerWidth
    let height = window.innerHeight
    let dpr = Math.min(window.devicePixelRatio || 1, 2)

    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()

    const flakeCount = width <= 768 ? 50 : 90
    const flakes = Array.from({ length: flakeCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1.6 + Math.random() * 3.4,
      speedY: 0.45 + Math.random() * 1.15,
      swayAmp: 0.35 + Math.random() * 0.9,
      swayPhase: Math.random() * Math.PI * 2,
      swayFreq: 0.008 + Math.random() * 0.016,
      alpha: 0.55 + Math.random() * 0.4,
      tint: Math.random() > 0.38,
    }))

    let rafId = 0
    const render = () => {
      ctx.clearRect(0, 0, width, height)

      for (let i = 0; i < flakes.length; i += 1) {
        const f = flakes[i]
        f.y += f.speedY
        f.swayPhase += f.swayFreq
        f.x += Math.sin(f.swayPhase) * f.swayAmp

        if (f.y > height + 8) {
          f.y = -8
          f.x = Math.random() * width
        }
        if (f.x > width + 8) f.x = -8
        if (f.x < -8) f.x = width + 8

        const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 1.7)
        if (f.tint) {
          grad.addColorStop(0, `rgba(255, 255, 255, ${f.alpha})`)
          grad.addColorStop(0.55, `rgba(186, 224, 255, ${f.alpha * 0.72})`)
          grad.addColorStop(1, 'rgba(186, 224, 255, 0)')
        } else {
          grad.addColorStop(0, `rgba(255, 255, 255, ${f.alpha})`)
          grad.addColorStop(0.6, `rgba(219, 234, 254, ${f.alpha * 0.55})`)
          grad.addColorStop(1, 'rgba(219, 234, 254, 0)')
        }

        ctx.beginPath()
        ctx.arc(f.x, f.y, f.r * 1.7, 0, Math.PI * 2)
        ctx.fillStyle = grad
        ctx.fill()
      }

      rafId = window.requestAnimationFrame(render)
    }

    rafId = window.requestAnimationFrame(render)
    window.addEventListener('resize', resize)
    return () => {
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
    }
  }, [seasonActive])

  // Fly Santa across every 1 minute (first flyby 4.5s after entering site)
  useEffect(() => {
    if (!seasonActive) return
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return
    }

    let hideTimer = null
    const launchSanta = () => {
      if (!isChristmasSeasonActive()) {
        setSeasonActive(false)
        setSantaFlying(false)
        return
      }
      setSantaFlightId((prev) => prev + 1)
      setSantaFlying(true)
      clearTimeout(hideTimer)
      hideTimer = setTimeout(() => {
        setSantaFlying(false)
      }, SANTA_FLIGHT_DURATION_MS)
    }

    const firstTimer = setTimeout(launchSanta, SANTA_INITIAL_DELAY_MS)
    const intervalTimer = setInterval(launchSanta, SANTA_INTERVAL_MS)

    return () => {
      clearTimeout(firstTimer)
      clearInterval(intervalTimer)
      clearTimeout(hideTimer)
    }
  }, [seasonActive])

  if (!seasonActive) return null

  return (
    <>
      <div className="xmas-overlay" aria-hidden="true">
        <canvas ref={canvasRef} className="xmas-snow-canvas" />
      </div>

      {santaFlying && (
        <div className="xmas-santa-track" aria-hidden="true">
          <div key={santaFlightId} className="xmas-santa-runner">
            <span className="xmas-santa-trail" />
            <span className="xmas-sparkle s1" />
            <span className="xmas-sparkle s2" />
            <span className="xmas-sparkle s3" />
            <span className="xmas-sparkle s4" />
            <img className="xmas-santa-sprite" src={santaSleighImg} alt="" />
          </div>
        </div>
      )}
    </>
  )
}

export default ChristmasOverlay
