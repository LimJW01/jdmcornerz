// A car listing is hidden from other visitors once its 60 days are over.
export function isListingExpired(listing) {
  return new Date(listing.expiresAt) < new Date()
}
