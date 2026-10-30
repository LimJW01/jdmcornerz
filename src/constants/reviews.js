// The four kinds of verified review. The values match the "kind" column of the reviews table.
//   sourceColumn   what was used: the database checks it is the reviewer's and it is finished
//   subjectColumn  what the review rates, used to list a page's reviews
//   rates          how the review prompt names what is being rated
export const REVIEW_KINDS = {
  workshop: { sourceColumn: 'booking_id', subjectColumn: 'workshop_id', rates: 'this workshop' },
  rental: { sourceColumn: 'rental_booking_id', subjectColumn: 'rental_car_id', rates: 'this car' },
  service: {
    sourceColumn: 'service_appointment_id',
    subjectColumn: 'service_vendor_id',
    rates: 'this service',
  },
  purchase: {
    sourceColumn: 'listing_purchase_id',
    subjectColumn: 'reviewee_id',
    rates: 'the seller',
  },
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
