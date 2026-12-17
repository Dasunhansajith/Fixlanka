import verifiedBadgeImg from '../assets/verified-badge.png'

function VerifiedBadge({ size = 17 }) {
  return (
    <img
      src={verifiedBadgeImg}
      alt="Verified Technician"
      title="Verified FixLanka Technician"
      className="verified-badge-inline"
      style={{ width: size, height: size }}
    />
  )
}

export default VerifiedBadge
