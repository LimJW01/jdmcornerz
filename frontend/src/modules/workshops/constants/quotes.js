// Where a quote request stands, for its owner and for a workshop that quoted it.
// "tone" decides the badge colour, see StatusBadge.vue.

// `expired`: no new quotes, but the owner can still book the ones that came in.
export const hasExpired = (request) =>
  request.status === 'open' && request.expiresAt <= new Date().toISOString()

export function ownerQuoteStatus(request) {
  const count = request.quotes.length
  if (request.status === 'booked') return { label: 'Booked', tone: 'success' }
  if (request.status === 'closed') return { label: 'Closed', tone: 'muted' }
  if (count) return { label: `${count} ${count === 1 ? 'quote' : 'quotes'}`, tone: 'success' }
  if (hasExpired(request)) return { label: 'Expired', tone: 'muted' }
  return { label: 'Waiting for quotes', tone: 'warning' }
}

export function workshopQuoteStatus(request, quote) {
  if (quote.chosen) return { label: 'Booked with you', tone: 'success' }
  if (request.status === 'booked') return { label: 'Booked elsewhere', tone: 'muted' }
  if (request.status === 'closed') return { label: 'Closed by the customer', tone: 'muted' }
  return { label: 'Waiting for the customer', tone: 'warning' }
}
