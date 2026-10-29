// Shared rules for listing photos (cars and parts).

export const MAX_PHOTOS = 8
export const MAX_PHOTO_BYTES = 5 * 1024 * 1024 // 5 MB
export const ALLOWED_PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp']

// The storage buckets (folders in Supabase Storage) the photos are kept in.
export const PHOTO_BUCKETS = {
  cars: 'car-photos',
  parts: 'part-photos',
}
