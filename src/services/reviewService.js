import { supabase } from '@/lib/supabase'

const REVIEW_COLUMNS = 'id, booking_id, workshop_id, reviewer_name, rating, comment, created_at'

// Convert database names (snake_case) to the names used in the rest of the site (camelCase).
function toReview(row) {
  return {
    id: row.id,
    bookingId: row.booking_id,
    workshopId: row.workshop_id,
    reviewerName: row.reviewer_name,
    rating: row.rating,
    comment: row.comment,
    createdAt: row.created_at,
  }
}

// All reviews of one workshop, newest first (public).
export async function fetchWorkshopReviews(workshopId) {
  const { data, error } = await supabase
    .from('reviews')
    .select(REVIEW_COLUMNS)
    .eq('workshop_id', workshopId)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data.map(toReview)
}

// The reviews the logged-in user has written (used to know which bookings are already reviewed).
export async function fetchMyReviews(userId) {
  const { data, error } = await supabase
    .from('reviews')
    .select(REVIEW_COLUMNS)
    .eq('user_id', userId)
  if (error) throw error
  return data.map(toReview)
}

// The database checks that the booking is yours and completed. Workshop and name are filled in there.
export async function createReview({ bookingId, rating, comment }) {
  const { data, error } = await supabase
    .from('reviews')
    .insert({ booking_id: bookingId, rating, comment })
    .select(REVIEW_COLUMNS)
    .single()
  if (error) throw error
  return toReview(data)
}
