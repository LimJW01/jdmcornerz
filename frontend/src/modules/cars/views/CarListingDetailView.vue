<script setup>
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { ArrowLeft, Clock, Gauge, MapPin, Pencil, SearchX, TriangleAlert } from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import EmptyState from '@/shared/components/EmptyState.vue'
import LoadingSkeleton from '@/shared/components/LoadingSkeleton.vue'
import PhotoGallery from '@/shared/components/PhotoGallery.vue'
import SaveButton from '@/modules/saved/components/SaveButton.vue'
import SellerContact from '@/modules/reviews/components/SellerContact.vue'
import ListingPassport from '@/modules/garage/components/ListingPassport.vue'
import CarSheet from '@/modules/cars/components/CarSheet.vue'
import CompareBar from '@/modules/cars/components/CompareBar.vue'
import CompareCheckbox from '@/modules/cars/components/CompareCheckbox.vue'
import LoanEstimate from '@/modules/cars/components/LoanEstimate.vue'
import CarListingCover from '@/modules/cars/components/CarListingCover.vue'
import ReportForm from '@/modules/reports/components/ReportForm.vue'
import RateSellerPanel from '@/modules/reviews/components/RateSellerPanel.vue'
import ReviewsPanel from '@/modules/reviews/components/ReviewsPanel.vue'
import { useAsyncData } from '@/shared/composables/useAsyncData'
import { usePageTitle } from '@/shared/composables/usePageTitle'
import { useAuth } from '@/modules/account/composables/useAuth'
import { useSellerReviews } from '@/modules/reviews/composables/useSellerReviews'
import { PHOTO_BUCKETS } from '@backend/shared/storageBuckets'
import { fetchCarListingById } from '@backend/cars/carListingService'
import { SAVED_ITEM_KINDS } from '@backend/saved/savedItemService'
import { formatMileage, formatPrice, formatTimeAgo, keepHyphens } from '@/shared/utils/format'
import { isExpired } from '@/modules/cars/utils/expiry'
import { useLoanTerms } from '@/modules/cars/composables/useLoanTerms'
import { listedBySeller } from '@/modules/reviews/utils/listedBy'
import { t } from '@/shared/composables/useLanguage'

// One car for sale: photos, its sheet (details and notes) and what buyers say about
// the seller on the left; the price, seller contact, "Bought this?" and (for the seller) edit links,
// or a report form for everyone else, on the right.

const route = useRoute()
const { user } = useAuth()

const { data: car, loading, error } = useAsyncData(() => fetchCarListingById(route.params.id), null)
usePageTitle(() => car.value?.title)

const isMine = computed(() => !!car.value && car.value.userId === user.value?.id)
const isSold = computed(() => car.value?.status === 'sold')
const hasExpired = computed(() => !!car.value && isExpired(car.value))

const isForSale = computed(() => !isSold.value && !hasExpired.value)

const { estimateLoan } = useLoanTerms()
const loanEstimate = computed(() => estimateLoan(car.value?.price))

const { reviews: sellerReviews, reload: reloadSellerReviews } = useSellerReviews(car)

// A sale was confirmed (the car is now sold) or the seller was rated.
async function handlePurchaseChanged() {
  car.value = await fetchCarListingById(route.params.id)
  reloadSellerReviews()
}
</script>

<template>
  <section>
    <RouterLink :to="{ name: 'car-listings' }" class="back-link"
      ><ArrowLeft :size="16" /> {{ t('All cars') }}</RouterLink
    >

    <LoadingSkeleton v-if="loading" layout="page" />
    <EmptyState v-else-if="error" tone="error" :icon="TriangleAlert">
      {{ t('Could not load this car. Please try again later.') }}
    </EmptyState>
    <EmptyState
      v-else-if="!car"
      :icon="SearchX"
      title-tag="h1"
      :title="t('This car is not available')"
    >
      {{ t('It may have been sold or removed.') }}
      <template #actions>
        <BaseButton :to="{ name: 'car-listings' }">{{ t('See all cars') }}</BaseButton>
      </template>
    </EmptyState>

    <template v-else>
      <p v-if="isSold" class="notice listing-notice">{{ t('This car is marked as sold.') }}</p>
      <p v-else-if="hasExpired" class="notice listing-notice">
        {{ t('This listing has expired and is hidden from other visitors.') }}
      </p>

      <div class="listing-layout open-sections">
        <PhotoGallery
          class="listing-layout__gallery"
          :bucket="PHOTO_BUCKETS.cars"
          :photo-paths="car.photoPaths"
          :title="car.title"
        >
          <template #empty><CarListingCover :car="car" /></template>
        </PhotoGallery>

        <aside class="listing-layout__aside">
          <section class="surface-card panel price-card">
            <h1 class="name-title">{{ keepHyphens(car.title) }}</h1>
            <div class="title-row">
              <div class="price price--large">{{ formatPrice(car.price) }}</div>
              <SaveButton :kind="SAVED_ITEM_KINDS.carListing" :item-id="car.id" with-label />
            </div>
            <a v-if="isForSale && loanEstimate" href="#loan" class="loan-link">
              {{
                t('About {price} a month with a loan', { price: formatPrice(loanEstimate.monthly) })
              }}
            </a>
            <p class="price-card__meta">
              <span><Gauge :size="14" /> {{ formatMileage(car.mileageKm) }}</span>
              <span><MapPin :size="14" /> {{ t(car.state) }}</span>
              <span :title="t('When it was listed')">
                <Clock :size="14" /> {{ formatTimeAgo(car.createdAt) }}
              </span>
            </p>

            <CompareCheckbox v-if="isForSale" :car-id="car.id" />

            <div v-if="isMine" class="price-card__owner">
              <BaseButton :to="{ name: 'edit-car-listing', params: { id: car.id } }">
                <Pencil :size="15" /> {{ t('Edit listing') }}
              </BaseButton>
              <BaseButton :to="{ name: 'my-car-listings' }" variant="ghost">
                {{ t('My car listings') }}
              </BaseButton>
            </div>
          </section>

          <SellerContact
            :lister="listedBySeller(car)"
            :phone="car.contactPhone"
            :item-title="car.title"
          />
          <ListingPassport :listing="car" />
          <RateSellerPanel listing-kind="car" :listing="car" @changed="handlePurchaseChanged" />
          <ReportForm v-if="!isMine" kind="car" :item-id="car.id" />
        </aside>

        <div class="listing-layout__facts detail-stack">
          <CarSheet :car="car" />
          <div v-if="isForSale" class="detail-stack loan-and-transfer">
            <LoanEstimate :price="car.price" />
            <RouterLink :to="{ name: 'car-buying-guide', hash: '#transfer' }">
              {{ t('How to transfer the car to your name') }}
            </RouterLink>
          </div>
        </div>

        <ReviewsPanel
          class="listing-layout__reviews"
          kind="purchase"
          :reviews="sellerReviews"
          :title="t('What buyers say about {name}', { name: car.sellerName })"
          :empty-text="
            t('Bought from this seller? Tap “I bought this”, and rate them once they confirm.')
          "
        />
      </div>
      <CompareBar />
    </template>
  </section>
</template>

<style scoped>
.listing-notice {
  margin-bottom: var(--space-4);
}

.loan-and-transfer {
  gap: var(--space-4);
}

.loan-link {
  width: fit-content;
  font-size: 14px;
}
</style>
