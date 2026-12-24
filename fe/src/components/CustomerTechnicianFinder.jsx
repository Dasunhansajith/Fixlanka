import { useEffect, useMemo, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import liveTechTruckImg from '../assets/live-tech-truck.png'
import { distanceKm, resolveLocationCoords } from './sriLankaDistricts'
import VerifiedBadge from './VerifiedBadge'
import { getAuthToken } from '../utils/authStorage'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8082'

const CUSTOMER_GPS_ICON = L.divIcon({
  className: 'cust-live-gps-icon',
  html: `
    <div class="cust-gps-pin-wrap">
      <span class="cust-gps-pulse"></span>
      <span class="cust-gps-core"></span>
    </div>
  `,
  iconSize: [28, 28],
  iconAnchor: [14, 14],
  popupAnchor: [0, -14],
})

const TECH_TRUCK_ICON = L.divIcon({
  className: 'tech-live-pin-icon',
  html: `
    <div class="tech-live-pin-wrap">
      <span class="tech-live-pin-pulse"></span>
      <img src="${liveTechTruckImg}" alt="Verified Technician" class="tech-live-truck-img" />
    </div>
  `,
  iconSize: [34, 44],
  iconAnchor: [17, 22],
  popupAnchor: [0, -20],
})

function formatEta(minutes) {
  const total = Math.max(1, Math.round(minutes))
  if (total < 60) return `${total} min${total === 1 ? '' : 's'}`
  const hrs = Math.floor(total / 60)
  const mins = total % 60
  return mins > 0 ? `${hrs} hr ${mins} min` : `${hrs} hr`
}

function estimateFallbackMins(km) {
  return Math.max(3, Math.round(((km * 1.32) / 38) * 60))
}

function extractPhotoSrc(raw) {
  if (!raw || typeof raw !== 'string') return ''
  const idx = raw.indexOf('::')
  return idx === -1 ? raw : raw.slice(idx + 2)
}

function CustomerTechnicianFinder({
  selectedService,
  user,
  liveCoords,
  livePlaceName,
  liveDistrictName,
  gpsStatus,
  onRetryGps,
  onRequestSent,
  onJobAccepted,
}) {
  const mapContainerRef = useRef(null)
  const mapInstanceRef = useRef(null)
  const layerGroupRef = useRef(null)

  const [directoryTechs, setDirectoryTechs] = useState([])
  const [loading, setLoading] = useState(true)
  const [scanning, setScanning] = useState(true)
  const [scanTick, setScanTick] = useState(0)
  const [pickedTechId, setPickedTechId] = useState(null)
  const [routeInfo, setRouteInfo] = useState(null)
  const [routeLoading, setRouteLoading] = useState(false)
  const [sendingTechId, setSendingTechId] = useState(null)
  const [sentResult, setSentResult] = useState(null)
  const [profileTech, setProfileTech] = useState(null)
  const [declinedNotice, setDeclinedNotice] = useState('')
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    const token = getAuthToken()
    if (!token || !selectedService) return

    let active = true
    fetch(
      `${API_BASE_URL}/api/technician/directory?category=${encodeURIComponent(selectedService)}`,
      { headers: { Authorization: `Bearer ${token}` } }
    )
      .then((res) => (res.ok ? res.json() : []))
      .then((rows) => {
        if (active && Array.isArray(rows)) setDirectoryTechs(rows)
      })
      .catch(() => {
        if (active) setDirectoryTechs([])
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    const timer = setTimeout(() => {
      if (active) setScanning(false)
    }, 1500)

    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [selectedService, scanTick])

  const customerCoords = useMemo(() => {
    if (liveCoords) return [liveCoords.lat, liveCoords.lng]
    return resolveLocationCoords(null, user?.district || 'Colombo')
  }, [liveCoords, user?.district])

  const sortedTechnicians = useMemo(() => {
    return directoryTechs
      .filter((tech) => !user?.id || tech.userId !== user.id)
      .map((tech) => {
        const hasLive = tech.liveLat != null && tech.liveLng != null
        const coords = hasLive
          ? [tech.liveLat, tech.liveLng]
          : resolveLocationCoords(tech.city, tech.district)
        const km = distanceKm(customerCoords[0], customerCoords[1], coords[0], coords[1])
        return {
          ...tech,
          hasLive,
          coords,
          distanceKm: km,
        }
      })
      .sort((a, b) => a.distanceKm - b.distanceKm)
  }, [directoryTechs, customerCoords, user])

  const pickedTech = useMemo(() => {
    if (sortedTechnicians.length === 0) return null
    return sortedTechnicians.find((t) => t.id === pickedTechId) || sortedTechnicians[0]
  }, [sortedTechnicians, pickedTechId])

  // Fetch real driving route geometry + exact distance & ETA from Technician -> Customer
  useEffect(() => {
    if (!pickedTech) return

    let active = true
    const [techLat, techLng] = pickedTech.coords
    const [custLat, custLng] = customerCoords

    fetch(
      `https://router.project-osrm.org/route/v1/driving/${techLng},${techLat};${custLng},${custLat}?overview=full&geometries=geojson`
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active) return
        const route = data?.routes?.[0]
        if (route?.geometry?.coordinates?.length) {
          const latLngPath = route.geometry.coordinates.map(([lng, lat]) => [lat, lng])
          setRouteInfo({
            techId: pickedTech.id,
            path: latLngPath,
            distanceKm: route.distance / 1000,
            durationMins: route.duration / 60,
            isRoadRoute: true,
          })
        } else {
          setRouteInfo({
            techId: pickedTech.id,
            path: [pickedTech.coords, customerCoords],
            distanceKm: pickedTech.distanceKm,
            durationMins: estimateFallbackMins(pickedTech.distanceKm),
            isRoadRoute: false,
          })
        }
      })
      .catch(() => {
        if (!active) return
        setRouteInfo({
          techId: pickedTech.id,
          path: [pickedTech.coords, customerCoords],
          distanceKm: pickedTech.distanceKm,
          durationMins: estimateFallbackMins(pickedTech.distanceKm),
          isRoadRoute: false,
        })
      })
      .finally(() => {
        if (active) setRouteLoading(false)
      })

    return () => {
      active = false
    }
  }, [pickedTech, customerCoords])

  const scanReelItems = useMemo(() => {
    const baseItems =
      sortedTechnicians.length > 0
        ? sortedTechnicians.map((t) => ({
            key: `real-${t.id}`,
            name: t.fullName,
            business: t.businessName,
            area: t.city ? `${t.city}, ${t.district}` : t.district,
            km: `${t.distanceKm.toFixed(1)} km`,
          }))
        : [
            { key: 's1', name: 'Checking Nearby Zone', business: `${selectedService} Network`, area: 'Live GPS Radius', km: 'Scanning' },
            { key: 's2', name: 'Checking Kurunegala', business: `${selectedService} Network`, area: 'North Western', km: 'Scanning' },
            { key: 's3', name: 'Checking Western Zone', business: `${selectedService} Network`, area: 'Colombo • Gampaha', km: 'Scanning' },
            { key: 's4', name: 'Checking Central Zone', business: `${selectedService} Network`, area: 'Kandy • Matale', km: 'Scanning' },
          ]

    const padded = [...baseItems]
    while (padded.length < 6) {
      padded.push(...baseItems.map((x, idx) => ({ ...x, key: `${x.key}-p-${padded.length}-${idx}` })))
    }
    return [...padded, ...padded.map((x, idx) => ({ ...x, key: `${x.key}-d-${idx}` }))]
  }, [sortedTechnicians, selectedService])

  // Initialize Leaflet Google-tile Map on Left Side
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return

    const map = L.map(mapContainerRef.current, {
      center: customerCoords,
      zoom: 12,
      zoomControl: true,
      scrollWheelZoom: false,
    })

    L.tileLayer('https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}', {
      maxZoom: 19,
      attribution: '&copy; Google Maps',
    }).addTo(map)

    layerGroupRef.current = L.layerGroup().addTo(map)
    mapInstanceRef.current = map
    const resizeTimer = setTimeout(() => map.invalidateSize(), 150)

    return () => {
      clearTimeout(resizeTimer)
      map.remove()
      mapInstanceRef.current = null
      layerGroupRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Plot Customer Live GPS + Registered Category Technicians + Route Line
  useEffect(() => {
    const map = mapInstanceRef.current
    const group = layerGroupRef.current
    if (!map || !group) return

    group.clearLayers()
    const bounds = [customerCoords]

    const custMarker = L.marker(customerCoords, {
      icon: CUSTOMER_GPS_ICON,
      zIndexOffset: 900,
    }).addTo(group)

    custMarker.bindPopup(`
      <div style="font-family: Inter, sans-serif; min-width: 150px;">
        <strong style="color:#2563eb; display:block;">● Your Live Location</strong>
        <span style="font-size:12px; color:#0f172a;">
          ${livePlaceName || user?.district || 'Current Location'}
        </span>
      </div>
    `)

    for (const tech of sortedTechnicians) {
      bounds.push(tech.coords)
      const isPicked = pickedTech?.id === tech.id
      const marker = L.marker(tech.coords, {
        icon: TECH_TRUCK_ICON,
        zIndexOffset: isPicked ? 1100 : 700,
      }).addTo(group)

      marker.on('click', () => {
        setRouteLoading(true)
        setPickedTechId(tech.id)
      })
      marker.bindPopup(`
        <div style="font-family: Inter, sans-serif; min-width: 170px;">
          <strong style="color:#123b63; display:block;">${tech.fullName} ✓</strong>
          <div style="font-size:12px; color:#334155;">${tech.businessName}</div>
          <div style="font-size:11.5px; color:#f59e0b; font-weight:700; margin-top:2px;">
            ${tech.reviewCount > 0 ? `★ ${tech.rating.toFixed(1)} (${tech.reviewCount})` : '★ New'} • ${tech.distanceKm.toFixed(1)} km away
          </div>
          <div style="font-size:11px; color:#64748b;">
            ${tech.city ? `${tech.city}, ` : ''}${tech.district}
          </div>
        </div>
      `)
    }

    const activeRoute = routeInfo && pickedTech && routeInfo.techId === pickedTech.id ? routeInfo : null

    if (pickedTech) {
      const routePath = activeRoute?.path || [pickedTech.coords, customerCoords]
      L.polyline(routePath, {
        color: '#ffffff',
        weight: 8,
        opacity: 0.92,
      }).addTo(group)

      L.polyline(routePath, {
        color: '#1d4ed8',
        weight: 5,
        opacity: 0.9,
        dashArray: activeRoute?.isRoadRoute === false ? '8 8' : undefined,
      }).addTo(group)

      const routeLineBounds = L.latLngBounds(routePath)
      map.fitBounds(routeLineBounds, { padding: [44, 44], maxZoom: 14 })
    } else if (bounds.length > 1) {
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 13 })
    } else {
      map.setView(customerCoords, liveCoords ? 14 : 11, { animate: true })
    }
  }, [customerCoords, sortedTechnicians, pickedTech, routeInfo, livePlaceName, user?.district, liveCoords])

  const triggerRescan = (keepNotice = false) => {
    setLoading(true)
    setScanning(true)
    setSentResult(null)
    setErrorMsg('')
    if (!keepNotice) setDeclinedNotice('')
    setScanTick((n) => n + 1)
  }

  // Poll sent request status every 2s so if technician declines, customer immediately re-scans
  useEffect(() => {
    const jobId = sentResult?.job?.id
    const jobStatus = sentResult?.job?.status
    if (!jobId || (jobStatus && jobStatus !== 'OPEN')) return

    const token = getAuthToken()
    if (!token) return

    let active = true
    const checkStatus = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/jobs/my-requests`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        if (!res.ok || !active) return
        const rows = await res.json()
        if (!Array.isArray(rows) || !active) return

        const updated = rows.find((r) => r.id === jobId)
        if (!updated) return

        if (updated.status === 'DECLINED') {
          setDeclinedNotice(
            `${sentResult.tech.fullName} declined your request. Re-scanning nearby ${selectedService} technicians...`
          )
          setLoading(true)
          setScanning(true)
          setSentResult(null)
          setErrorMsg('')
          setScanTick((n) => n + 1)
          if (onRequestSent) onRequestSent(updated)
        } else if (updated.status === 'ACCEPTED' || updated.status === 'COMPLETED') {
          const enriched = {
            ...updated,
            technicianPhone: updated.technicianPhone || sentResult.tech.mobileNumber,
          }
          setSentResult((prev) => (prev ? { ...prev, job: enriched } : null))
          if (onJobAccepted) {
            onJobAccepted(enriched)
          } else if (onRequestSent) {
            onRequestSent(enriched)
          }
        }
      } catch {
        // Ignore transient poll errors
      }
    }

    const timer = setInterval(checkStatus, 2000)
    return () => {
      active = false
      clearInterval(timer)
    }
  }, [sentResult, selectedService, onRequestSent, onJobAccepted])

  const handlePickAndNotify = async (targetTech) => {
    if (!targetTech || sendingTechId !== null) return
    const token = getAuthToken()
    if (!token) return

    setPickedTechId(targetTech.id)
    setSendingTechId(targetTech.id)
    setDeclinedNotice('')
    setErrorMsg('')
    try {
      const res = await fetch(`${API_BASE_URL}/api/jobs`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: `${selectedService} Request`,
          category: selectedService,
          district: liveDistrictName || user?.district || targetTech.district,
          town: livePlaceName || user?.district || '',
          targetTechnicianId: targetTech.id,
          customerLat: liveCoords ? liveCoords.lat : customerCoords[0],
          customerLng: liveCoords ? liveCoords.lng : customerCoords[1],
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.message || 'Could not notify technician.')

      const enriched = {
        ...data,
        technicianPhone: data.technicianPhone || targetTech.mobileNumber,
      }
      setSentResult({ tech: targetTech, job: enriched })
      if (onRequestSent) onRequestSent(enriched)
    } catch (err) {
      setErrorMsg(err.message || 'Failed to send request.')
    } finally {
      setSendingTechId(null)
    }
  }

  const liveBadgeText = liveCoords
    ? livePlaceName
      ? `Live: ${livePlaceName} (±${liveCoords.accuracy}m)`
      : `Live GPS (±${liveCoords.accuracy}m)`
    : gpsStatus === 'denied'
      ? 'Allow Browser GPS'
      : 'Detecting Live GPS...'

  return (
    <div className="cust-finder-split">
      {/* LEFT SIDE: PickMe-style Live Google Map showing Customer + Category Technicians */}
      <div className="cust-finder-card cust-map-panel">
        <div className="cust-finder-head">
          <div>
            <span className="cust-finder-kicker">Live Service Map</span>
            <h3>{selectedService} Technicians Around You</h3>
          </div>
          <button type="button" className="cust-gps-pill" onClick={onRetryGps}>
            <span className={`tech-live-beacon ${gpsStatus === 'live' ? 'on' : ''}`} />
            <span>{liveBadgeText}</span>
          </button>
        </div>

        <div ref={mapContainerRef} className="cust-pickme-map" aria-label="Nearby technicians map" />

        {pickedTech && (
          <div className="cust-route-summary-bar">
            <div className="cust-route-metrics">
              <span className="cust-route-title">
                Route: <strong>{pickedTech.fullName}</strong> &rarr; You
              </span>
              <span className="cust-route-pills">
                <span className="cust-eta-pill">
                  {routeLoading
                    ? 'Calculating route...'
                    : `${(routeInfo?.techId === pickedTech.id ? routeInfo.distanceKm : pickedTech.distanceKm).toFixed(1)} km • ~${formatEta(
                        routeInfo?.techId === pickedTech.id
                          ? routeInfo.durationMins
                          : estimateFallbackMins(pickedTech.distanceKm)
                      )}`}
                </span>
              </span>
            </div>
            <a
              className="cust-gmaps-link"
              href={`https://www.google.com/maps/dir/?api=1&origin=${pickedTech.coords[0]},${pickedTech.coords[1]}&destination=${customerCoords[0]},${customerCoords[1]}&travelmode=driving`}
              target="_blank"
              rel="noreferrer"
            >
              Google Maps Route &nearr;
            </a>
          </div>
        )}

        <div className="cust-map-legend-row">
          <span className="cust-legend-item">
            <span className="cust-gps-dot-legend" /> Your Live Location
          </span>
          <span className="cust-legend-item">
            <img src={liveTechTruckImg} alt="" /> Registered {selectedService} Pros ({sortedTechnicians.length})
          </span>
        </div>
      </div>

      {/* RIGHT SIDE: PickMe-style Technician Picker (Photo + Star Rating + Distance -> Pick & Ring) */}
      <div className="cust-finder-card cust-radar-card">
        <div className="cust-finder-head">
          <div>
            <span className="cust-finder-kicker">
              {scanning ? 'Searching Nearby...' : 'Choose Your Technician'}
            </span>
            <h3>
              {scanning
                ? `Finding ${selectedService} Pros`
                : `${sortedTechnicians.length} Registered Technician${sortedTechnicians.length === 1 ? '' : 's'}`}
            </h3>
          </div>
          <button type="button" className="tech-pro-link-btn" onClick={() => triggerRescan(false)}>
            Re-Scan
          </button>
        </div>

        {declinedNotice && (
          <div className="cust-declined-notice" role="status">
            <span>{declinedNotice}</span>
            <button
              type="button"
              className="cust-notice-close"
              onClick={() => setDeclinedNotice('')}
              aria-label="Dismiss notice"
            >
              &times;
            </button>
          </div>
        )}
        {errorMsg && <div className="tech-form-error">{errorMsg}</div>}

        {scanning ? (
          <div className="cust-scan-stage" aria-live="polite">
            <div className="cust-scan-beam" />
            <div className="cust-scan-reel">
              {scanReelItems.map((item) => (
                <div key={item.key} className="cust-scan-reel-row">
                  <div className="cust-scan-dot" />
                  <div className="cust-scan-copy">
                    <strong>{item.name}</strong>
                    <span>
                      {item.business} &bull; {item.area}
                    </span>
                  </div>
                  <span className="cust-scan-dist">{item.km}</span>
                </div>
              ))}
            </div>
          </div>
        ) : loading ? (
          <div className="cust-finder-empty">Loading verified {selectedService} technicians...</div>
        ) : sortedTechnicians.length === 0 ? (
          <div className="cust-finder-empty">
            No approved <strong>{selectedService}</strong> technicians registered yet. Approve a
            technician in Admin Dashboard to see them here.
          </div>
        ) : sentResult ? (
          sentResult.job?.status === 'ACCEPTED' || sentResult.job?.status === 'COMPLETED' ? (
            <div className="cust-ringing-sent-box accepted">
              <div className="cust-ringing-icon accepted">✅</div>
              <h4>{sentResult.tech.fullName} Accepted Your Request!</h4>
              <p>
                <strong>{sentResult.tech.businessName}</strong> is confirmed for your{' '}
                <strong>{selectedService}</strong> request. Check <strong>Activity</strong> for live
                job progress.
              </p>
              <button
                type="button"
                className="tech-pro-link-btn"
                onClick={() => triggerRescan(false)}
              >
                Find Another Technician
              </button>
            </div>
          ) : (
            <div className="cust-ringing-sent-box">
              <div className="cust-ringing-icon">
                <span className="cust-ring-wave" />
                🔔
              </div>
              <h4>Ringing {sentResult.tech.fullName}...</h4>
              <p>
                Notification &amp; alert sent to <strong>{sentResult.tech.businessName}</strong>.
                Waiting for response &mdash; if declined, we will automatically search again.
              </p>
              <button
                type="button"
                className="tech-pro-link-btn"
                onClick={() => triggerRescan(false)}
              >
                Pick Another Technician
              </button>
            </div>
          )
        ) : (
          <div className="cust-pickme-list">
            {sortedTechnicians.map((tech, idx) => {
              const isSelected = pickedTech?.id === tech.id
              const isSendingThis = sendingTechId === tech.id
              const distLabel =
                isSelected && routeInfo?.techId === tech.id
                  ? `${routeInfo.distanceKm.toFixed(1)} km`
                  : tech.distanceKm < 1
                    ? `${Math.round(tech.distanceKm * 1000)} m`
                    : `${tech.distanceKm.toFixed(1)} km`
              const etaLabel = formatEta(
                isSelected && routeInfo?.techId === tech.id
                  ? routeInfo.durationMins
                  : estimateFallbackMins(tech.distanceKm)
              )

              return (
                <div
                  key={tech.id}
                  role="button"
                  tabIndex={0}
                  className={`cust-pickme-row ${isSelected ? 'selected' : ''}`}
                  onClick={() => {
                    setRouteLoading(true)
                    setPickedTechId(tech.id)
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      setRouteLoading(true)
                      setPickedTechId(tech.id)
                    }
                  }}
                >
                  <div className="cust-tech-left">
                    <div className="cust-avatar-wrap">
                      {tech.photo ? (
                        <img className="cust-tech-avatar" src={tech.photo} alt={tech.fullName} />
                      ) : (
                        <div className="cust-tech-avatar">
                          {tech.fullName?.charAt(0)?.toUpperCase() || 'T'}
                        </div>
                      )}
                      <span className="cust-online-dot" title="Online & Available" />
                    </div>

                    <div className="cust-tech-info">
                      <div className="cust-tech-name-line">
                        <strong>{tech.fullName}</strong>
                        <VerifiedBadge size={15} />
                        {idx === 0 && <span className="cust-nearest-badge">Nearest</span>}
                        {isSelected && <span className="cust-route-active-pill">On Map</span>}
                        <span
                          className={`cust-capacity-badge ${
                            (tech.ongoingJobs || 0) >= 3 ? 'busy' : ''
                          }`}
                        >
                          {(tech.ongoingJobs || 0) >= 3
                            ? 'Busy (3/3 Ongoing)'
                            : `${tech.ongoingJobs || 0}/3 Ongoing`}
                        </span>
                      </div>

                      <span className="cust-tech-biz">{tech.businessName}</span>

                      <div className="cust-rating-line">
                        <span className="cust-stars">
                          {tech.reviewCount > 0
                            ? `★ ${tech.rating.toFixed(1)} (${tech.reviewCount})`
                            : '★ New'}
                        </span>
                        <span>&bull; {tech.experienceYears} yrs exp</span>
                        <span>
                          &bull; {tech.city ? `${tech.city}, ` : ''}
                          {tech.district}
                        </span>
                      </div>

                      {tech.skills && (
                        <span className="cust-tech-skills" title={tech.skills}>
                          {tech.skills}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="cust-pickme-right">
                    <div className="cust-metrics-pill">
                      <span className="cust-distance-tag">{distLabel}</span>
                      <span className="cust-eta-sub">~{etaLabel}</span>
                    </div>

                    <div className="cust-card-cta-row">
                      <button
                        type="button"
                        className="cust-card-profile-btn"
                        onClick={(e) => {
                          e.stopPropagation()
                          setProfileTech(tech)
                        }}
                      >
                        View Profile
                      </button>

                      <button
                        type="button"
                        className="cust-card-pick-btn"
                        disabled={sendingTechId !== null || (tech.ongoingJobs || 0) >= 3}
                        onClick={(e) => {
                          e.stopPropagation()
                          handlePickAndNotify(tech)
                        }}
                      >
                        {(tech.ongoingJobs || 0) >= 3
                          ? 'Busy (3/3)'
                          : isSendingThis
                            ? 'Sending...'
                            : 'Pick & Request →'}
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Public Technician Portfolio & Experience Modal (No private PII shown) */}
      {profileTech && (
        <div
          className="cust-profile-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`${profileTech.fullName} profile`}
          onClick={() => setProfileTech(null)}
        >
          <div className="cust-profile-modal" onClick={(e) => e.stopPropagation()}>
            <div className="cust-profile-modal-head">
              <div className="cust-profile-modal-hero">
                {profileTech.photo ? (
                  <img className="cust-profile-modal-avatar" src={profileTech.photo} alt={profileTech.fullName} />
                ) : (
                  <div className="cust-profile-modal-avatar">
                    {profileTech.fullName?.charAt(0)?.toUpperCase() || 'T'}
                  </div>
                )}
                <div>
                  <div className="cust-tech-name-line">
                    <h3>{profileTech.fullName}</h3>
                    <VerifiedBadge size={17} />
                  </div>
                  <p className="cust-profile-modal-biz">{profileTech.businessName}</p>
                  <div className="cust-rating-line">
                    <span className="cust-stars">
                      {profileTech.reviewCount > 0
                        ? `★ ${profileTech.rating.toFixed(1)} (${profileTech.reviewCount} review${profileTech.reviewCount === 1 ? '' : 's'})`
                        : '★ New'}
                    </span>
                    <span>&bull; {profileTech.experienceYears} yrs experience</span>
                    <span>
                      &bull; {profileTech.city ? `${profileTech.city}, ` : ''}
                      {profileTech.district}
                    </span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="cust-profile-modal-close"
                onClick={() => setProfileTech(null)}
                aria-label="Close profile"
              >
                &times;
              </button>
            </div>

            <div className="cust-profile-stats-row">
              <div className="cust-profile-stat-box">
                <strong>{profileTech.experienceYears} Years</strong>
                <span>Field Experience</span>
              </div>
              <div className="cust-profile-stat-box">
                <strong>{profileTech.completedJobs || profileTech.completedWorks?.length || 0}</strong>
                <span>Completed Works</span>
              </div>
              <div className="cust-profile-stat-box">
                <strong>{profileTech.availability || 'Mon - Sat'}</strong>
                <span>Availability</span>
              </div>
            </div>

            {Array.isArray(profileTech.serviceCategories) && profileTech.serviceCategories.length > 0 && (
              <div className="cust-profile-section">
                <h4>Registered Services</h4>
                <div className="cust-profile-chips">
                  {profileTech.serviceCategories.map((cat) => (
                    <span key={cat} className="cust-profile-chip navy">
                      {cat}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {(profileTech.skills || profileTech.description) && (
              <div className="cust-profile-section">
                <h4>About &amp; Skills</h4>
                {profileTech.description && <p className="cust-profile-bio">{profileTech.description}</p>}
                {profileTech.skills && (
                  <p className="cust-profile-skills-line">
                    <strong>Skills:</strong> {profileTech.skills}
                  </p>
                )}
              </div>
            )}

            <div className="cust-profile-section">
              <h4>Completed Work &amp; Photos</h4>
              {(() => {
                const works = Array.isArray(profileTech.completedWorks) ? profileTech.completedWorks : []
                const extraPhotos = (Array.isArray(profileTech.workPhotos) ? profileTech.workPhotos : [])
                  .map(extractPhotoSrc)
                  .filter(Boolean)
                if (works.length === 0 && extraPhotos.length === 0) {
                  return (
                    <p className="cust-profile-empty">
                      Verified technician with {profileTech.experienceYears} years of experience. No work
                      photos uploaded yet.
                    </p>
                  )
                }
                return (
                  <div className="cust-profile-works-grid">
                    {works.map((work, i) => (
                      <div key={`w-${work.id || i}`} className="cust-profile-work-card">
                        {work.photoData && (
                          <img src={work.photoData} alt={work.title} className="cust-profile-work-img" />
                        )}
                        <div className="cust-profile-work-body">
                          <strong>{work.title}</strong>
                          <span>
                            {work.category} &bull; {work.town ? `${work.town}, ` : ''}
                            {work.district}
                            {work.completedDate ? ` • ${work.completedDate}` : ''}
                          </span>
                          {work.notes && <p>{work.notes}</p>}
                        </div>
                      </div>
                    ))}
                    {extraPhotos.map((src, idx) => (
                      <div key={`wp-${idx}`} className="cust-profile-work-card">
                        <img
                          src={src}
                          alt={`Completed work ${idx + 1}`}
                          className="cust-profile-work-img"
                        />
                        <div className="cust-profile-work-body">
                          <strong>Completed Work Sample #{idx + 1}</strong>
                          <span>Verified Previous Work</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )
              })()}
            </div>

            <div className="cust-profile-modal-foot">
              <button
                type="button"
                className="tech-pro-link-btn"
                onClick={() => setProfileTech(null)}
              >
                Close
              </button>
              <button
                type="button"
                className="cust-card-pick-btn"
                disabled={sendingTechId !== null || (profileTech.ongoingJobs || 0) >= 3}
                onClick={() => {
                  const chosen = profileTech
                  setProfileTech(null)
                  handlePickAndNotify(chosen)
                }}
              >
                {(profileTech.ongoingJobs || 0) >= 3
                  ? 'Busy (3/3 Ongoing)'
                  : sendingTechId === profileTech.id
                    ? 'Sending...'
                    : `Pick ${profileTech.fullName} & Request →`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default CustomerTechnicianFinder
