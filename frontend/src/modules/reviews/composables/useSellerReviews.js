import { ref, watch } from 'vue'
import { reportError } from '@backend/shared/errorReportService'
import { fetchReviews } from '@backend/reviews/reviewService'

// What buyers said about the seller of a part or car, loaded once the listing is known.
//   const { reviews, reload } = useSellerReviews(part)
export function useSellerReviews(listing) {
  const reviews = ref([])

  async function reload() {
    const sellerId = listing.value?.userId
    if (!sellerId) return
    try {
      reviews.value = await fetchReviews('purchase', sellerId)
    } catch (err) {
      reportError(err, 'useSellerReviews: reload')
    }
  }

  watch(() => listing.value?.userId, reload)

  return { reviews, reload }
}
