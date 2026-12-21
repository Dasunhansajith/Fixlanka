export function buildPhoneLinks(rawPhone) {
  if (!rawPhone) return null
  const trimmed = String(rawPhone).trim()
  const digits = trimmed.replace(/\D/g, '')
  if (!digits) return null
  let intlDigits = digits
  if (digits.startsWith('0')) {
    intlDigits = `94${digits.slice(1)}`
  } else if (digits.length === 9) {
    intlDigits = `94${digits}`
  }
  return {
    display: trimmed.startsWith('+') ? trimmed : `+${intlDigits}`,
    telHref: `tel:+${intlDigits}`,
    waHref: `https://wa.me/${intlDigits}`,
  }
}
