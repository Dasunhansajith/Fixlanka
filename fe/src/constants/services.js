import plumbingIcon from '../assets/categories/plumbing.png'
import electricalIcon from '../assets/categories/electrical.png'
import acIcon from '../assets/categories/ac.png'
import carpentryIcon from '../assets/categories/carpentry.png'
import paintingIcon from '../assets/categories/painting.png'
import masonryIcon from '../assets/categories/masonry.png'
import applianceIcon from '../assets/categories/appliance.png'
import constructionIcon from '../assets/categories/construction.png'
import cleaningIcon from '../assets/categories/cleaning.png'
import gardeningIcon from '../assets/categories/gardening.png'
import vehicleIcon from '../assets/categories/vehicle.png'
import cctvIcon from '../assets/categories/cctv.png'

export const SERVICES = [
  { id: 'plumbing', iconKey: 'plumbing', name: 'Plumbing', icon: plumbingIcon, active: true },
  { id: 'electrical', iconKey: 'electrical', name: 'Electrical Services', icon: electricalIcon, active: true },
  { id: 'ac', iconKey: 'ac', name: 'AC & Air Conditioning', icon: acIcon, active: true },
  { id: 'carpentry', iconKey: 'carpentry', name: 'Carpentry', icon: carpentryIcon, active: true },
  { id: 'painting', iconKey: 'painting', name: 'Painting', icon: paintingIcon, active: true },
  { id: 'masonry', iconKey: 'masonry', name: 'Masonry & Tiling', icon: masonryIcon, active: true },
  { id: 'appliance', iconKey: 'appliance', name: 'Appliance Repair', icon: applianceIcon, active: true },
  { id: 'construction', iconKey: 'construction', name: 'Construction & Renovation', icon: constructionIcon, active: true },
  { id: 'cleaning', iconKey: 'cleaning', name: 'Cleaning Services', icon: cleaningIcon, active: true },
  { id: 'gardening', iconKey: 'gardening', name: 'Gardening & Landscaping', icon: gardeningIcon, active: true },
  { id: 'vehicle', iconKey: 'vehicle', name: 'Vehicle Services', icon: vehicleIcon, active: true },
  { id: 'cctv', iconKey: 'cctv', name: 'CCTV & Security Systems', icon: cctvIcon, active: true },
]

const ICON_BY_KEY = Object.fromEntries(SERVICES.map((s) => [s.iconKey, s.icon]))
const ICON_BY_NAME = Object.fromEntries(SERVICES.map((s) => [s.name.toLowerCase(), s.icon]))

export function resolveCategoryIcon(cat) {
  if (!cat) return null
  if (cat.iconData) return cat.iconData
  if (cat.icon) return cat.icon
  if (cat.iconKey && ICON_BY_KEY[cat.iconKey]) return ICON_BY_KEY[cat.iconKey]
  if (cat.slug && ICON_BY_KEY[cat.slug]) return ICON_BY_KEY[cat.slug]
  if (cat.name && ICON_BY_NAME[cat.name.toLowerCase()]) return ICON_BY_NAME[cat.name.toLowerCase()]
  return null
}

export function normalizeBackendCategories(rows) {
  if (!Array.isArray(rows)) return SERVICES
  return rows.map((cat) => ({
    ...cat,
    icon: resolveCategoryIcon(cat),
  }))
}
