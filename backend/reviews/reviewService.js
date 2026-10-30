import { supabase } from '@backend/supabaseClient'

// Verified reviews of workshops, rental cars, car services and sellers. The kind of review
// (workshop, rental, service or purchase) matches the "kind" column of the reviews table:
//   source   what was used: the database checks it is the reviewer's and it is finished
//   subject  what the review rates, used to list a page's reviews
const REVIEW_COLUMNS_BY_KIND = {
  workshop: { source: 'booking_id', subject: 'workshop_id' },
  rental: { source: 'rental_booking_id', subject: 'rental_car_id' },
  service: { source: 'service_appointment_id', subject: 'service_vendor_id' },
  purchase: { source: 'listing_purchase_id', subject: 'reviewee_id' },
}

const REVIEW_COLUMNS =
  'id, kind, booking_id, rental_booking_id, service_appointment_id, listing_purchase_id, ' +
  'reviewer_name, rating, comment, created_at'

// Convert database names (snake_case) to the names used in the rest of the site (camelCase).
// `sourceId` is the booking, rental, appointment or purchase the review was written for.
function toReview(row) {
  return {
    id: row.id,
    kind: row.kind,
    sourceId: row[REVIEW_COLUMNS_BY_KIND[row.kind].source],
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
    .eq(REVIEW_COLUMNS_BY_KIND[kind].subject, subjectId)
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
    .insert({ [REVIEW_COLUMNS_BY_KIND[kind].source]: sourceId, rating, comment })
    .select(REVIEW_COLUMNS)
    .single()
  if (error) throw error
  return toReview(data)
}
