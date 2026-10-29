// Spots a likely typo in a common email address ending: "ahmad@gmial.com" -> "ahmad@gmail.com".

const COMMON_DOMAINS = [
  'gmail.com',
  'yahoo.com',
  'yahoo.com.my',
  'ymail.com',
  'hotmail.com',
  'hotmail.my',
  'outlook.com',
  'live.com',
  'icloud.com',
]

// How many letters must be added, removed, changed or swapped to turn one word into the other.
function editDistance(a, b) {
  const rows = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)])
  for (let j = 1; j <= b.length; j++) rows[0][j] = j
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      rows[i][j] = Math.min(rows[i - 1][j] + 1, rows[i][j - 1] + 1, rows[i - 1][j - 1] + cost)
      const swapped = i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]
      if (swapped) rows[i][j] = Math.min(rows[i][j], rows[i - 2][j - 2] + 1)
    }
  }
  return rows[a.length][b.length]
}

// The corrected address, or '' when the ending looks right (or is not close to a common one).
export function suggestEmail(email) {
  const [name, domain] = email.trim().toLowerCase().split('@')
  if (!name || !domain || COMMON_DOMAINS.includes(domain)) return ''
  const closest = COMMON_DOMAINS.find((common) => editDistance(domain, common) <= 2)
  return closest ? `${name}@${closest}` : ''
}
