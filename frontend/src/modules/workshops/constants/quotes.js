import { t } from '@/shared/composables/useLanguage'

// Where a quote request stands, for its owner and for a workshop that quoted it.
// "tone" decides the badge colour, see StatusBadge.vue.

// `expired`: no new quotes, but the owner can still book the ones that came in.
export const hasExpired = (request) =>
  request.status === 'open' && request.expiresAt <= new Date().toISOString()

export function ownerQuoteStatus(request) {
  const count = request.quotes.length
  if (request.status === 'booked') return { label: t('Booked'), tone: 'success' }
  if (request.status === 'closed') return { label: t('Closed'), tone: 'muted' }
  if (count)
    return {
      label: t(count === 1 ? '{count} quote' : '{count} quotes', { count }),
      tone: 'success',
    }
  if (hasExpired(request)) return { label: t('Expired'), tone: 'muted' }
  return { label: t('Waiting for quotes'), tone: 'warning' }
}

export function workshopQuoteStatus(request, quote) {
  if (quote.chosen) return { label: t('Booked with you'), tone: 'success' }
  if (request.status === 'booked') return { label: t('Booked elsewhere'), tone: 'muted' }
  if (request.status === 'closed') return { label: t('Closed by the customer'), tone: 'muted' }
  return { label: t('Waiting for the customer'), tone: 'warning' }
}
