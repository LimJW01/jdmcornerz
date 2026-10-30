// True once something's `expiresAt` date has passed.
// Car listings expire 60 days after posting and are then hidden from other visitors.
export function isExpired(item) {
  return new Date(item.expiresAt) < new Date()
}
