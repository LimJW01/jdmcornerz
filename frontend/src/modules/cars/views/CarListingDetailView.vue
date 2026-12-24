<script setup>
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import {
  ArrowLeft,
  CalendarDays,
  CarFront,
  Clock,
  Cog,
  Gauge,
  Hash,
  MapPin,
  Pencil,
  SearchX,
  TriangleAlert,
} from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import BaseTag from '@/shared/components/BaseTag.vue'
import EmptyState from '@/shared/components/EmptyState.vue'
import LoadingSkeleton from '@/shared/components/LoadingSkeleton.vue'
import PhotoGallery from '@/shared/components/PhotoGallery.vue'
import SaveButton from '@/modules/saved/components/SaveButton.vue'
import SellerContact from '@/shared/components/SellerContact.vue'
import SpecTiles from '@/shared/components/SpecTiles.vue'
import CarListingCover from '@/modules/cars/components/CarListingCover.vue'
import ReportCarListingForm from '@/modules/cars/components/ReportCarListingForm.vue'
import RateSellerPanel from '@/modules/reviews/components/RateSellerPanel.vue'
import ReviewsPanel from '@/modules/reviews/components/ReviewsPanel.vue'
import { useAsyncData } from '@/shared/composables/useAsyncData'
import { usePageTitle } from '@/shared/composables/usePageTitle'
import { useAuth } from '@/modules/account/composables/useAuth'
import { useSellerReviews } from '@/modules/reviews/composables/useSellerReviews'
import { transmissionLabel } from '@/modules/cars/constants/cars'
import { PHOTO_BUCKETS } from '@backend/shared/storageBuckets'
import { sellerType } from '@/modules/reviews/constants/sellers'
import { fetchCarListingById } from '@backend/cars/carListingService'
import { SAVED_ITEM_KINDS } from '@backend/saved/savedItemService'
import { formatMileage, formatPrice, formatTimeAgo } from '@/shared/utils/format'
import { isExpired } from '@/modules/cars/utils/expiry'
import { listedBySeller } from '@/modules/reviews/utils/listedBy'

// One car for sale: photos, "At a glance" facts, the description and what buyers say about the
// seller on the left; the price, seller contact, "Bought this?" and (for the seller) edit links,
// or a report form for everyone else, on the right.

const route = useRoute()
const { user } = useAuth()

const { data: car, loading, error } = useAsyncData(() => fetchCarListingById(route.params.id), null)
usePageTitle(() => car.value?.title)

const isMine = computed(() => !!car.value && car.value.userId === user.value?.id)
const isSold = computed(() => car.value?.status === 'sold')
const hasExpired = computed(() => !!car.value && isExpired(car.value))
const seller = computed(() => sellerType(car.value?.sellerType))

const { reviews: sellerReviews, reload: reloadSellerReviews } = useSellerReviews(car)

// A sale was confirmed (the car is now sold) or the seller was rated.
async function handlePurchaseChanged() {
  car.value = await fetchCarListingById(route.params.id)
  reloadSellerReviews()
}

const facts = computed(() => [
  { icon: CarFront, label: 'Brand / model', value: `${car.value.brand} ${car.value.model}` },
  { icon: Hash, label: 'Chassis', value: car.value.chassis },
  { icon: CalendarDays, label: 'Year', value: String(car.value.year) },
  { icon: Gauge, label: 'Mileage', value: formatMileage(car.value.mileageKm) },
  { icon: Cog, label: 'Transmission', value: transmissionLabel(car.value.transmission) },
  { icon: MapPin, label: 'Location', value: car.value.state },
])
</script>

<template>
  <section>
    <RouterLink :to="{ name: 'car-listings' }" class="back-link"
      ><ArrowLeft :size="16" /> All cars</RouterLink
    >

    <LoadingSkeleton v-if="loading" layout="page" />
    <EmptyState v-else-if="error" tone="error" :icon="TriangleAlert">
      Could not load this car. Please try again later.
    </EmptyState>
    <EmptyState v-else-if="!car" :icon="SearchX" title-tag="h1" title="This car is not available">
      It may have been sold or removed.
      <template #actions>
        <BaseButton :to="{ name: 'car-listings' }">See all cars</BaseButton>
      </template>
    </EmptyState>

    <template v-else>
      <p v-if="isSold" class="notice listing-notice">This car is marked as sold.</p>
      <p v-else-if="hasExpired" class="notice listing-notice">
        This listing has expired and is hidden from other visitors.
      </p>

      <div class="listing-layout">
        <PhotoGallery
          class="listing-layout__gallery"
          :bucket="PHOTO_BUCKETS.cars"
          :photo-paths="car.photoPaths"
          :title="car.title"
        >
          <template #empty><CarListingCover :car="car" /></template>
        </PhotoGallery>

        <aside class="listing-layout__aside">
          <section class="glass-card panel price-card">
            <div class="tag-row">
              <BaseTag :tone="seller.tone">
                <component :is="seller.icon" :size="12" /> {{ seller.label }}
              </BaseTag>
              <BaseTag tone="blue">{{ car.brand }}</BaseTag>
              <BaseTag v-if="car.chassis" tone="amber">{{ car.chassis }}</BaseTag>
            </div>
            <div class="title-row">
              <div class="price price--large">{{ formatPrice(car.price) }}</div>
              <SaveButton :kind="SAVED_ITEM_KINDS.carListing" :item-id="car.id" with-label />
            </div>
            <h1>{{ car.title }}</h1>
            <p class="price-card__meta">
              <span><Gauge :size="14" /> {{ formatMileage(car.mileageKm) }}</span>
              <span><MapPin :size="14" /> {{ car.state }}</span>
              <span title="When it was listed">
                <Clock :size="14" /> {{ formatTimeAgo(car.createdAt) }}
              </span>
            </p>

            <div v-if="isMine" class="price-card__owner">
              <BaseButton :to="{ name: 'edit-car-listing', params: { id: car.id } }">
                <Pencil :size="15" /> Edit listing
              </BaseButton>
              <BaseButton :to="{ name: 'my-car-listings' }" variant="ghost">
                My car listings
              </BaseButton>
            </div>
          </section>

          <SellerContact
            :lister="listedBySeller(car)"
            :phone="car.contactPhone"
            :item-title="car.title"
          />
          <RateSellerPanel listing-kind="car" :listing="car" @changed="handlePurchaseChanged" />
          <ReportCarListingForm v-if="!isMine" :car-listing-id="car.id" />
        </aside>

        <SpecTiles class="listing-layout__facts" :items="facts" />

        <section v-if="car.description" class="glass-card panel listing-layout__description">
          <h2>Description</h2>
          <p class="seller-text">{{ car.description }}</p>
        </section>

        <ReviewsPanel
          class="listing-layout__reviews"
          kind="purchase"
          :reviews="sellerReviews"
          :title="`What buyers say about ${car.sellerName}`"
          empty-text="Bought from this seller? Tap “I bought this”, and rate them once they confirm."
        />
      </div>
    </template>
  </section>
</template>

<style scoped>
.listing-notice {
  margin-bottom: var(--space-4);
}
</style>
