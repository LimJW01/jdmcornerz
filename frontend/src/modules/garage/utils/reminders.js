import { REMINDER_WARNING_DAYS } from '@/modules/garage/constants/garage'
import { daysUntil } from '@/shared/utils/dates'
import { formatDate } from '@/shared/utils/format'
import { t } from '@/shared/composables/useLanguage'

// Turns a reminder date into a label and colour for StatusBadge, e.g.
//   no date          -> "Not set"            (grey)
//   already passed   -> "Overdue 3 days"     (red)
//   within 30 days   -> "Due in 12 days"     (yellow)
//   later            -> "Until 5 Mar 2027"   (green)
export function getReminderStatus(isoDate) {
  if (!isoDate) return { label: t('Not set'), tone: 'muted' }
  const days = daysUntil(isoDate)
  if (days < 0) {
    const label = t(days === -1 ? 'Overdue {days} day' : 'Overdue {days} days', { days: -days })
    return { label, tone: 'danger' }
  }
  if (days === 0) return { label: t('Due today'), tone: 'danger' }
  if (days <= REMINDER_WARNING_DAYS) {
    const label = t(days === 1 ? 'Due in {days} day' : 'Due in {days} days', { days })
    return { label, tone: 'warning' }
  }
  return {
    label: t('Until {date}', { date: formatDate(isoDate).replace(/^\w+, /, '') }),
    tone: 'success',
  }
}

// True when a reminder is overdue or coming up soon (red or yellow).
export function needsAttention(isoDate) {
  return ['danger', 'warning'].includes(getReminderStatus(isoDate).tone)
}
