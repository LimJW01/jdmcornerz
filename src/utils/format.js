// Turns 18500 into "RM 18,500".
export function formatPrice(amount) {
  return `RM ${amount.toLocaleString('en-MY')}`
}

// Turns "2026-11-05" into "Thu, 5 Nov 2026".
export function formatDate(isoDate) {
  return new Date(`${isoDate}T00:00:00`).toLocaleDateString('en-MY', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

// Today's date as "YYYY-MM-DD" in the visitor's own time zone (used for date pickers).
export function todayIsoDate() {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}
