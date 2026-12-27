import { t, translatable } from '@/shared/composables/useLanguage'

// The three kinds of verified review (the "kind" column of the reviews table), and how the
// review prompt asks for each. Which columns each kind uses is in
// backend/reviews/reviewService.js.
export const REVIEW_KINDS = {
  workshop: {
    get question() {
      return t('How would you rate this workshop?')
    },
    get button() {
      return t('Rate this workshop')
    },
    get done() {
      return t('You rated this workshop')
    },
  },
  service: {
    get question() {
      return t('How would you rate this service?')
    },
    get button() {
      return t('Rate this service')
    },
    get done() {
      return t('You rated this service')
    },
  },
  purchase: {
    get question() {
      return t('How would you rate the seller?')
    },
    get button() {
      return t('Rate the seller')
    },
    get done() {
      return t('You rated the seller')
    },
  },
}

// The word shown under the stars while choosing, 1 to 5.
export const RATING_WORDS = [
  translatable('Poor'),
  translatable('Fair'),
  translatable('Good'),
  translatable('Great'),
  translatable('Excellent'),
]

// Who verified reviews come from, shown above each page's reviews.
export const VERIFIED_REVIEW_NOTES = {
  get workshop() {
    return t('Only customers with a completed booking can leave a review.')
  },
  get service() {
    return t('Only customers with a completed appointment can leave a review.')
  },
  get purchase() {
    return t('Only buyers the seller confirmed can leave a review.')
  },
}

// What a listing is listed by when no member manages it (sample workshops and vendors).
export const SITE_TEAM_NAME = translatable('JDM Cornerz team')
