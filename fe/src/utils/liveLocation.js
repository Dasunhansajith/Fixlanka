/**
 * Shared live browser geolocation + English reverse geocoding helper.
 * Prioritizes high-accuracy positioning (just like TechnicianCoverageMap)
 * with clean network fallback when needed.
 */
export function reverseLookupEnglish(lat, lng) {
  return fetch(
    `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&accept-language=en`
  )
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => {
      if (!data?.address) return null
      const a = data.address
      const area =
        a.suburb ||
        a.town ||
        a.city_district ||
        a.city ||
        a.village ||
        a.state_district ||
        ''
      const district = (a.state_district || a.county || '').replace(/\s*District$/i, '').trim()
      return { area, district }
    })
    .catch(() => null)
}

export function startLiveLocationWatch({ onLocation, onStatus }) {
  if (typeof navigator === 'undefined' || !navigator.geolocation) {
    onStatus('unsupported')
    return () => {}
  }

  let active = true
  onStatus('locating')

  const emitPos = (pos) => {
    if (!active) return
    onLocation(pos.coords.latitude, pos.coords.longitude, Math.round(pos.coords.accuracy || 0))
    onStatus('live')
  }

  // Primary high-accuracy request + continuous watch
  navigator.geolocation.getCurrentPosition(
    emitPos,
    () => {
      navigator.geolocation.getCurrentPosition(
        emitPos,
        (err) => {
          if (active) onStatus(err.code === 1 ? 'denied' : 'unavailable')
        },
        { enableHighAccuracy: false, maximumAge: 0, timeout: 12000 }
      )
    },
    { enableHighAccuracy: true, maximumAge: 0, timeout: 15000 }
  )

  const watchId = navigator.geolocation.watchPosition(
    emitPos,
    (err) => {
      if (active && err.code === 1) onStatus('denied')
    },
    { enableHighAccuracy: true, maximumAge: 0, timeout: 20000 }
  )

  return () => {
    active = false
    navigator.geolocation.clearWatch(watchId)
  }
}

export function fetchOneShotLiveLocation({ onLocation, onStatus }) {
  if (typeof navigator === 'undefined' || !navigator.geolocation) {
    onStatus('unsupported')
    return
  }
  onStatus('locating')
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      onLocation(pos.coords.latitude, pos.coords.longitude, Math.round(pos.coords.accuracy || 0))
      onStatus('live')
    },
    () => {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          onLocation(pos.coords.latitude, pos.coords.longitude, Math.round(pos.coords.accuracy || 0))
          onStatus('live')
        },
        (err) => onStatus(err.code === 1 ? 'denied' : 'unavailable'),
        { enableHighAccuracy: false, maximumAge: 0, timeout: 12000 }
      )
    },
    { enableHighAccuracy: true, maximumAge: 0, timeout: 12000 }
  )
}
