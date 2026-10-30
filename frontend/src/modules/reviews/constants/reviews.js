// The four kinds of verified review (the "kind" column of the reviews table), and how the
// review prompt names what is being rated. Which columns each kind uses is in
// backend/reviews/reviewService.js.
export const REVIEW_KINDS = {
  workshop: { rates: 'this workshop' },
  rental: { rates: 'this car' },
  service: { rates: 'this service' },
  purchase: { rates: 'the seller' },
}

// The word shown under the stars while choosing, 1 to 5.
export const RATING_WORDS = ['Poor', 'Fair', 'Good', 'Great', 'Excellent']

// Who verified reviews come from, shown above each page's reviews.
export const VERIFIED_REVIEW_NOTES = {
  workshop: 'Only customers with a completed booking can leave a review.',
  rental: 'Only renters whose trip has ended can leave a review.',
  service: 'Only customers with a completed appointment can leave a review.',
  purchase: 'Only buyers the seller confirmed can leave a review.',
}

// What a listing is listed by when no member manages it (sample workshops and vendors).
export const SITE_TEAM_NAME = 'JDM Cornerz team'
