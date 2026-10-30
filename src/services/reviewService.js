import { supabase } from '@/lib/supabase'
import { REVIEW_KINDS } from '@/constants/reviews'

// Verified reviews of workshops, rental cars, car services and sellers (see constants/reviews.js).

const REVIEW_COLUMNS =
  'id, kind, booking_id, rental_booking_id, service_appointment_id, listing_purchase_id, ' +
  'reviewer_name, rating, comment, created_at'

// Convert database names (snake_case) to the names used in the rest of the site (camelCase).
// `sourceId` is the booking, rental, appointment or purchase the review was written for.
function toReview(row) {
  return {
    id: row.id,
    kind: row.kind,
    sourceId: row[REVIEW_KINDS[row.kind].sourceColumn],
    reviewerName: row.reviewer_name,
    rating: row.rating,
    comment: row.comment,
    createdAt: row.created_at,
  }
}

// The reviews of one workshop, rental car, service vendor or seller, newest first (public).
//   fetchReviews('rental', carId)    fetchReviews('purchase', sellerUserId)
export async function fetchReviews(kind, subjectId) {
  const { data, error } = await supabase
    .from('reviews')
    .select(REVIEW_COLUMNS)
    .eq('kind', kind)
    .eq(REVIEW_KINDS[kind].subjectColumn, subjectId)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data.map(toReview)
}

// The reviews the logged-in user has written (used to know what is already reviewed).
export async function fetchMyReviews(userId) {
  const { data, error } = await supabase
    .from('reviews')
    .select(REVIEW_COLUMNS)
    .eq('user_id', userId)
  if (error) throw error
  return data.map(toReview)
}

// The review a list of my reviews holds for one booking, rental, appointment or purchase, or null.
export function findReview(reviews, kind, sourceId) {
  return reviews.find((review) => review.kind === kind && review.sourceId === sourceId) ?? null
}

// The database checks the source is the user's and finished, and fills in the rest.
export async function createReview({ kind, sourceId, rating, comment }) {
  const { data, error } = await supabase
    .from('reviews')
    .insert({ [REVIEW_KINDS[kind].sourceColumn]: sourceId, rating, comment })
    .select(REVIEW_COLUMNS)
    .single()
  if (error) throw error
  return toReview(data)
}
