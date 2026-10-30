// Malaysian phone numbers. They are saved as "+60 12-345 6789".

import { onlyDigits } from '@/shared/utils/textField'

// The number without the country code, digits only. "012-345 6789", "+60 12-345 6789" and
// "60123456789" all become "123456789". ("+60" is always the country code; "60" without the +
// only when the number is too long to be a Malaysian number on its own.)
export function toNationalDigits(phone) {
  let digits = onlyDigits(phone)
  const hasCountryCode =
    phone.trim().startsWith('+60') || (digits.startsWith('60') && digits.length > 10)
  if (hasCountryCode) digits = digits.slice(2)
  return digits.replace(/^0+/, '')
}

// A real Malaysian number has 8 to 10 digits after +60 (e.g. 12-345 6789 or 3-1234 5678).
export function isValidNationalPhone(digits) {
  return /^[1-9]\d{7,9}$/.test(digits)
}

// Writes digits the usual Malaysian way, also while they are still being typed:
// "123456789" becomes "12-345 6789", "312345678" becomes "3-1234 5678".
// Mobiles (1x) and Sabah / Sarawak (8x) have a 2-digit prefix, other areas 1 digit.
export function formatNationalPhone(digits) {
  const prefixLength = /^[18]/.test(digits) ? 2 : 1
  const prefix = digits.slice(0, prefixLength)
  const rest = digits.slice(prefixLength)
  if (!rest) return prefix
  const firstGroup = rest.length > 7 ? 4 : 3
  return `${prefix}-${rest.slice(0, firstGroup)} ${rest.slice(firstGroup)}`.trim()
}

// Turns a Malaysian phone number into a WhatsApp link.
// "+60 12-345 6789" (or "012-345 6789") becomes https://wa.me/60123456789
export function toWhatsAppLink(phone, message = '') {
  const text = message ? `?text=${encodeURIComponent(message)}` : ''
  return `https://wa.me/60${toNationalDigits(phone)}${text}`
}

// Turns a phone number into a link that starts a phone call.
export function toTelLink(phone) {
  return `tel:+60${toNationalDigits(phone)}`
}
