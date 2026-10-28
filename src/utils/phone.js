// Turns a Malaysian phone number into a WhatsApp link.
// "012-345 6789" becomes https://wa.me/60123456789
export function toWhatsAppLink(phone, message = '') {
  let digits = phone.replace(/\D/g, '')
  if (digits.startsWith('0')) {
    digits = `60${digits.slice(1)}`
  }
  const text = message ? `?text=${encodeURIComponent(message)}` : ''
  return `https://wa.me/${digits}${text}`
}

// Turns a phone number into a link that starts a phone call.
export function toTelLink(phone) {
  return `tel:${phone.replace(/[^\d+]/g, '')}`
}
