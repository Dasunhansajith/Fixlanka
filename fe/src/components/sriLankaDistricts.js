export const DISTRICT_COORDS = {
  Colombo: [6.9271, 79.8612],
  Gampaha: [7.0873, 80.0144],
  Kalutara: [6.5854, 79.9607],
  Kandy: [7.2906, 80.6337],
  Matale: [7.4675, 80.6234],
  'Nuwara Eliya': [6.9497, 80.7891],
  Galle: [6.0535, 80.221],
  Matara: [5.9549, 80.555],
  Hambantota: [6.1246, 81.1185],
  Kurunegala: [7.4863, 80.3647],
  Puttalam: [8.0362, 79.8283],
  Ratnapura: [6.6828, 80.3992],
  Kegalle: [7.2513, 80.3464],
  Badulla: [6.9934, 81.055],
  Monaragala: [6.8728, 81.3507],
  Anuradhapura: [8.3114, 80.4037],
  Polonnaruwa: [7.9403, 81.0188],
  Trincomalee: [8.5874, 81.2152],
  Batticaloa: [7.731, 81.6747],
  Ampara: [7.2975, 81.682],
  Jaffna: [9.6615, 80.0255],
  Kilinochchi: [9.3803, 80.377],
  Mannar: [8.981, 79.9044],
  Mullaitivu: [9.2671, 80.8142],
  Vavuniya: [8.7514, 80.4971],
}

export const TOWN_COORDS = {
  // Kurunegala & North Western
  maho: [7.8239, 80.2764],
  wariyapola: [7.6246, 80.2464],
  kuliyapitiya: [7.4688, 80.0401],
  narammala: [7.4342, 80.2147],
  pannala: [7.3264, 79.9781],
  mawathagama: [7.4309, 80.4491],
  polgahawela: [7.3347, 80.3008],
  nikaweratiya: [7.7445, 80.1149],
  galgamuwa: [7.9979, 80.2735],
  chilaw: [7.5758, 79.7953],
  wennappuwa: [7.3456, 79.8404],
  // Colombo & Western
  nugegoda: [6.8649, 79.8997],
  maharagama: [6.848, 79.9265],
  dehiwala: [6.8513, 79.8659],
  'mount lavinia': [6.839, 79.8633],
  moratuwa: [6.773, 79.8816],
  kotte: [6.8905, 79.9015],
  kaduwela: [6.9357, 79.9843],
  malabe: [6.9041, 79.9547],
  homagama: [6.844, 80.0024],
  piliyandala: [6.8018, 79.9227],
  negombo: [7.2008, 79.8737],
  kadawatha: [7.0019, 79.9522],
  wattala: [6.9892, 79.8917],
  kelaniya: [6.9553, 79.922],
  'ja-ela': [7.0744, 79.8919],
  kiribathgoda: [6.9794, 79.9297],
  minuwangoda: [7.1663, 79.9533],
  panadura: [6.7132, 79.9026],
  horana: [6.7159, 80.0626],
  beruwala: [6.4788, 79.9828],
  // Central & Sabaragamuwa
  peradeniya: [7.2699, 80.5938],
  katugastota: [7.3309, 80.6231],
  gampola: [7.1643, 80.5696],
  kundasale: [7.2833, 80.6833],
  dambulla: [7.86, 80.6517],
  hatton: [6.8916, 80.5955],
  pelmadulla: [6.6233, 80.5432],
  balangoda: [6.6494, 80.7031],
  embilipitiya: [6.3422, 80.8489],
  eheliyagoda: [6.8469, 80.2647],
  kuruwita: [6.774, 80.3712],
  mawanella: [7.2535, 80.4454],
  warakapola: [7.2275, 80.1972],
  // Southern, North Central, Uva, Eastern, Northern
  ambalangoda: [6.2355, 80.0538],
  hikkaduwa: [6.1395, 80.1063],
  weligama: [5.975, 80.4297],
  tangalle: [6.024, 80.7911],
  tissamaharama: [6.2792, 81.2877],
  bandarawela: [6.8328, 80.9855],
  welimada: [6.9016, 80.9136],
  haputale: [6.7676, 80.9597],
  wellawaya: [6.7369, 81.1028],
  kekirawa: [8.0398, 80.5975],
  hingurakgoda: [8.0399, 80.9516],
  kalmunai: [7.4167, 81.8167],
  kattankudy: [7.6844, 81.7347],
  chavakachcheri: [9.6606, 80.165],
  pointpedro: [9.8167, 80.2333],
}

export const ALL_DISTRICTS = Object.keys(DISTRICT_COORDS)

export function resolveLocationCoords(town, district) {
  if (town) {
    const key = town.trim().toLowerCase()
    if (TOWN_COORDS[key]) return TOWN_COORDS[key]
  }
  if (district && DISTRICT_COORDS[district]) {
    return DISTRICT_COORDS[district]
  }
  return [7.8731, 80.7718]
}

export function distanceKm(lat1, lng1, lat2, lng2) {
  const toRad = (deg) => (deg * Math.PI) / 180
  const R = 6371
  const dLat = toRad(lat2 - lat1)
  const dLng = toRad(lng2 - lng1)
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2)
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}
