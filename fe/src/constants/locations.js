export const DEFAULT_PROVINCE_DISTRICTS = {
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

export function buildDefaultLocationRows() {
  const rows = []
  let idx = 1
  Object.entries(DEFAULT_PROVINCE_DISTRICTS).forEach(([province, districts]) => {
    districts.forEach((district) => {
      rows.push({ id: `default-${idx++}`, province, district, active: true })
    })
  })
  return rows
}

export function buildProvinceMapFromLocations(rows) {
  if (!Array.isArray(rows)) return DEFAULT_PROVINCE_DISTRICTS
  const map = {}
  rows.forEach((item) => {
    if (!item?.active || !item.province || !item.district) return
    if (!map[item.province]) map[item.province] = []
    if (!map[item.province].includes(item.district)) {
      map[item.province].push(item.district)
    }
  })
  return map
}

export function groupLocationsByProvince(rows) {
  const safeRows = Array.isArray(rows) && rows.length > 0 ? rows : buildDefaultLocationRows()
  const groups = new Map()
  safeRows.forEach((row) => {
    if (!groups.has(row.province)) {
      groups.set(row.province, { province: row.province, districts: [] })
    }
    groups.get(row.province).districts.push({
      id: row.id,
      province: row.province,
      district: row.district,
      active: Boolean(row.active),
    })
  })
  return Array.from(groups.values()).map((g) => {
    const activeCount = g.districts.filter((d) => d.active).length
    return {
      ...g,
      activeCount,
      totalCount: g.districts.length,
      active: activeCount > 0,
    }
  })
}
