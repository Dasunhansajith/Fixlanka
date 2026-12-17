import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import liveTechTruckImg from '../assets/live-tech-truck.png'
import { resolveLocationCoords } from './sriLankaDistricts'
import { getAuthToken } from '../utils/authStorage'
import {
  fetchOneShotLiveLocation,
  reverseLookupEnglish,
  startLiveLocationWatch,
} from '../utils/liveLocation'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8082'

const LIVE_PIN_ICON = L.divIcon({
  className: 'tech-live-pin-icon',
  html: `
    <div class="tech-live-pin-wrap">
      <span class="tech-live-pin-pulse"></span>
      <img src="${liveTechTruckImg}" alt="Live technician vehicle" class="tech-live-truck-img" />
    </div>
  `,
  iconSize: [34, 44],
  iconAnchor: [17, 22],
  popupAnchor: [0, -20],
})

function TechnicianCoverageMap({
  businessName,
  homeDistrict,
  homeCity,
  acceptedJobs = [],
  workItems = [],
}) {
  const mapContainerRef = useRef(null)
  const mapInstanceRef = useRef(null)
  const layerGroupRef = useRef(null)
  const liveLayerRef = useRef(null)

  const [selectedKey, setSelectedKey] = useState(null)
  const [focusLive, setFocusLive] = useState(true)
  const [livePos, setLivePos] = useState(null)
  const [detectedPlace, setDetectedPlace] = useState('')
  const [gpsStatus, setGpsStatus] = useState(() =>
    typeof navigator !== 'undefined' && navigator.geolocation ? 'locating' : 'unsupported'
  )

  const workedZones = useMemo(() => {
    const map = new Map()

    const addEntry = (district, town, jobTitle, sourceLabel) => {
      if (!district) return
      const cleanTown = town?.trim() || district
      const key = `${cleanTown.toLowerCase()}__${district.toLowerCase()}`
      const coords = resolveLocationCoords(cleanTown, district)
      const existing = map.get(key) || {
        key,
        town: cleanTown,
        district,
        coords,
        jobs: [],
        isBase: false,
      }
      if (jobTitle) {
        existing.jobs.push(`${jobTitle}${sourceLabel ? ` (${sourceLabel})` : ''}`)
      }
      map.set(key, existing)
    }

    for (const job of acceptedJobs) {
      addEntry(
        job.district,
        job.town,
        job.title,
        job.status === 'COMPLETED' ? 'Completed' : 'Accepted'
      )
    }

    for (const item of workItems) {
      addEntry(item.district, item.town, item.title, 'Portfolio')
    }

    if (homeDistrict) {
      const baseTown = homeCity?.trim() || homeDistrict
      const baseKey = `${baseTown.toLowerCase()}__${homeDistrict.toLowerCase()}`
      const coords = resolveLocationCoords(baseTown, homeDistrict)
      const existing = map.get(baseKey) || {
        key: baseKey,
        town: baseTown,
        district: homeDistrict,
        coords,
        jobs: [],
        isBase: true,
      }
      existing.isBase = true
      map.set(baseKey, existing)
    }

    if (map.size === 0) {
      map.set('colombo__colombo', {
        key: 'colombo__colombo',
        town: 'Colombo',
        district: 'Colombo',
        coords: resolveLocationCoords('Colombo', 'Colombo'),
        jobs: [],
        isBase: true,
      })
    }

    return Array.from(map.values())
  }, [acceptedJobs, workItems, homeDistrict, homeCity])

  const applyDetectedPos = useCallback((lat, lng, accuracy) => {
    const roundedAcc = Math.round(accuracy || 0)
    setLivePos((prev) => {
      if (prev && prev.accuracy > 0 && roundedAcc > prev.accuracy * 2 && roundedAcc > 1000) {
        return prev
      }
      return { lat, lng, accuracy: roundedAcc }
    })
    setGpsStatus('live')
    reverseLookupEnglish(lat, lng).then((info) => {
      if (info?.area) setDetectedPlace(info.area)
    })
    const token = getAuthToken()
    if (token) {
      fetch(`${API_BASE_URL}/api/technician/live-location`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ lat, lng }),
      }).catch(() => {})
    }
  }, [])

  useEffect(() => {
    return startLiveLocationWatch({
      onLocation: applyDetectedPos,
      onStatus: setGpsStatus,
    })
  }, [applyDetectedPos])

  const requestCurrentLocation = () => {
    setFocusLive(true)
    setSelectedKey(null)
    fetchOneShotLiveLocation({
      onLocation: applyDetectedPos,
      onStatus: setGpsStatus,
    })
  }

  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return

    const firstCoord = workedZones[0]?.coords || [7.8731, 80.7718]
    const map = L.map(mapContainerRef.current, {
      center: firstCoord,
      zoom: 10,
      zoomControl: true,
      scrollWheelZoom: false,
    })

    L.tileLayer('https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}', {
      maxZoom: 19,
      attribution: '&copy; Google Maps',
    }).addTo(map)

    layerGroupRef.current = L.layerGroup().addTo(map)
    liveLayerRef.current = L.layerGroup().addTo(map)
    mapInstanceRef.current = map

    return () => {
      map.remove()
      mapInstanceRef.current = null
      layerGroupRef.current = null
      liveLayerRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Render red coverage circles for worked areas
  useEffect(() => {
    const map = mapInstanceRef.current
    const group = layerGroupRef.current
    if (!map || !group) return

    group.clearLayers()

    for (const zone of workedZones) {
      const jobCount = zone.jobs.length
      const radiusMeters = jobCount > 0 ? 7500 + Math.min(jobCount, 4) * 1800 : 10000

      const redCircle = L.circle(zone.coords, {
        color: '#dc2626',
        weight: 2.5,
        fillColor: '#ef4444',
        fillOpacity: 0.22,
        radius: radiusMeters,
      }).addTo(group)

      const centerDot = L.circleMarker(zone.coords, {
        radius: 5.5,
        color: '#ffffff',
        weight: 2,
        fillColor: '#dc2626',
        fillOpacity: 1,
      }).addTo(group)

      const labelTitle =
        zone.town.toLowerCase() === zone.district.toLowerCase()
          ? zone.district
          : `${zone.town}, ${zone.district}`

      const jobListHtml =
        jobCount > 0
          ? `<ul style="margin:5px 0 0; padding-left:15px; font-size:11.5px; color:#334155;">${zone.jobs
              .slice(0, 4)
              .map((j) => `<li>${j}</li>`)
              .join('')}</ul>`
          : `<div style="font-size:11.5px; color:#475569; margin-top:3px;">Primary Base Coverage Area</div>`

      const popupHtml = `
        <div style="font-family: Inter, sans-serif; min-width: 165px;">
          <strong style="color:#123b63; display:block;">${labelTitle}</strong>
          ${businessName ? `<span style="font-size:11px; color:#dc2626; font-weight:700;">${businessName}</span>` : ''}
          ${jobListHtml}
        </div>
      `
      redCircle.bindPopup(popupHtml)
      centerDot.bindPopup(popupHtml)
    }
  }, [workedZones, businessName])

  // Render live red teardrop pin ONLY when real location is detected
  useEffect(() => {
    const map = mapInstanceRef.current
    const liveGroup = liveLayerRef.current
    if (!map || !liveGroup) return

    liveGroup.clearLayers()

    if (livePos) {
      const pinCoords = [livePos.lat, livePos.lng]
      const liveMarker = L.marker(pinCoords, {
        icon: LIVE_PIN_ICON,
        zIndexOffset: 1000,
      }).addTo(liveGroup)

      liveMarker.bindPopup(`
        <div style="font-family: Inter, sans-serif; min-width: 175px;">
          <strong style="color:#dc2626; display:block;">● Live Technician Location</strong>
          ${businessName ? `<div style="font-weight:700; color:#123b63; margin-top:2px;">${businessName}</div>` : ''}
          ${detectedPlace ? `<div style="font-size:12px; color:#0f172a; margin-top:2px;">${detectedPlace}</div>` : ''}
          <div style="font-size:11px; color:#475569; margin-top:3px;">
            ${livePos.lat.toFixed(5)}, ${livePos.lng.toFixed(5)} (±${livePos.accuracy}m)
          </div>
        </div>
      `)
    }

    const activeZone = workedZones.find((z) => z.key === selectedKey)
    if (activeZone) {
      map.setView(activeZone.coords, 12, { animate: true })
    } else if (focusLive && livePos) {
      map.setView([livePos.lat, livePos.lng], livePos.accuracy <= 500 ? 15 : 13, { animate: true })
    } else if (workedZones.length === 1) {
      map.setView(workedZones[0].coords, 11, { animate: true })
    } else {
      const bounds = workedZones.map((z) => z.coords)
      if (livePos) bounds.push([livePos.lat, livePos.lng])
      map.fitBounds(bounds, { padding: [36, 36], maxZoom: 12 })
    }
  }, [livePos, detectedPlace, workedZones, selectedKey, focusLive, businessName])

  return (
    <div className="tech-map-shell">
      {gpsStatus === 'denied' && (
        <div className="tech-map-status-note warn">
          Browser Location permission blocked. Allow Location in browser address bar and Windows Settings &rarr; Privacy &rarr; Location, then click Retry GPS.
        </div>
      )}

      {gpsStatus === 'unavailable' && (
        <div className="tech-map-status-note warn">
          Windows Location unavailable. Turn ON Windows Settings &rarr; Privacy &amp; security &rarr; Location (or provide a Google Maps Geolocation API key), then click Retry GPS.
        </div>
      )}

      {livePos && livePos.accuracy > 2000 && (
        <div className="tech-map-status-note">
          Detected via network/ISP (±{(livePos.accuracy / 1000).toFixed(1)} km). Turn ON Windows Location Services (Wi-Fi) or open on mobile for exact street-level GPS.
        </div>
      )}

      <div className="tech-map-pills">
        <button
          type="button"
          className={`tech-map-live-btn ${focusLive && !selectedKey ? 'active' : ''}`}
          onClick={requestCurrentLocation}
          title="Refresh live location"
        >
          <span className={`tech-live-beacon ${gpsStatus === 'live' ? 'on' : ''}`} />
          <span>
            {gpsStatus === 'live'
              ? detectedPlace
                ? `Live: ${detectedPlace}`
                : 'Live Location'
              : gpsStatus === 'locating'
                ? 'Detecting Location...'
                : 'Retry GPS'}
          </span>
        </button>

        {workedZones.map((zone) => {
          const label =
            zone.town.toLowerCase() === zone.district.toLowerCase()
              ? zone.district
              : `${zone.town} (${zone.district})`
          return (
            <button
              key={zone.key}
              type="button"
              className={`tech-map-pill ${selectedKey === zone.key ? 'active' : ''}`}
              onClick={() => {
                setFocusLive(false)
                setSelectedKey((prev) => (prev === zone.key ? null : zone.key))
              }}
            >
              <span className="tech-red-dot" />
              <span>
                {label}
                {zone.jobs.length > 0 ? ` • ${zone.jobs.length}` : ''}
              </span>
            </button>
          )
        })}
      </div>
      <div ref={mapContainerRef} className="tech-google-map" aria-label="Service coverage map" />
    </div>
  )
}

export default TechnicianCoverageMap
