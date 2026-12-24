<script setup>
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import {
  ArrowLeft,
  BadgeCheck,
  CarFront,
  Clock,
  Cog,
  Gauge,
  MapPin,
  PackageCheck,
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
import SellerContact from '@/modules/reviews/components/SellerContact.vue'
import SpecTiles from '@/shared/components/SpecTiles.vue'
import PartListingCover from '@/modules/parts/components/PartListingCover.vue'
import ReportForm from '@/modules/reports/components/ReportForm.vue'
import RateSellerPanel from '@/modules/reviews/components/RateSellerPanel.vue'
import ReviewsPanel from '@/modules/reviews/components/ReviewsPanel.vue'
import { useAsyncData } from '@/shared/composables/useAsyncData'
import { usePageTitle } from '@/shared/composables/usePageTitle'
import { useAuth } from '@/modules/account/composables/useAuth'
import { useSellerReviews } from '@/modules/reviews/composables/useSellerReviews'
import { partCategoryLabel } from '@/modules/parts/constants/parts'
import { PHOTO_BUCKETS } from '@backend/shared/storageBuckets'
import { sellerType } from '@/modules/reviews/constants/sellers'
import { fetchPartListingById } from '@backend/parts/partListingService'
import { SAVED_ITEM_KINDS } from '@backend/saved/savedItemService'
import { formatPrice, formatTimeAgo } from '@/shared/utils/format'
import { listedBySeller } from '@/modules/reviews/utils/listedBy'

// One part for sale: photos, "At a glance" facts, the description and what buyers say about the
// seller on the left; the price, seller contact, "Bought this?" and (for the seller) edit links,
// or a report form for everyone else, on the right.

const route = useRoute()
const { user } = useAuth()

const {
  data: part,
  loading,
  error,
} = useAsyncData(() => fetchPartListingById(route.params.id), null)
usePageTitle(() => part.value?.title)

const isMine = computed(() => !!part.value && part.value.userId === user.value?.id)

const seller = computed(() => sellerType(part.value?.sellerType))

const { reviews: sellerReviews, reload: reloadSellerReviews } = useSellerReviews(part)

// A sale was confirmed (the part is now sold) or the seller was rated.
async function handlePurchaseChanged() {
  part.value = await fetchPartListingById(route.params.id)
  reloadSellerReviews()
}

const facts = computed(() => [
  { icon: Cog, label: 'Type', value: partCategoryLabel(part.value.category) },
  { icon: CarFront, label: 'Fits', value: `${part.value.brand} ${part.value.chassis}`.trim() },
  { icon: Gauge, label: 'Engine', value: part.value.engine },
  { icon: BadgeCheck, label: 'Grade', value: part.value.grade },
  { icon: MapPin, label: 'Location', value: part.value.state },
  { icon: PackageCheck, label: 'What is included', value: part.value.includes, wide: true },
])
</script>

<template>
  <section>
    <RouterLink :to="{ name: 'part-listings' }" class="back-link">
      <ArrowLeft :size="16" /> All parts
    </RouterLink>

    <LoadingSkeleton v-if="loading" layout="page" />
    <EmptyState v-else-if="error" tone="error" :icon="TriangleAlert">
      Could not load this part. Please try again later.
    </EmptyState>
    <EmptyState v-else-if="!part" :icon="SearchX" title-tag="h1" title="This part is not available">
      It may have been sold or removed.
      <template #actions>
        <BaseButton :to="{ name: 'part-listings' }">See all parts</BaseButton>
      </template>
    </EmptyState>

    <template v-else>
      <p v-if="part.status === 'sold'" class="notice listing-notice">
        This part is marked as sold.
      </p>

      <div class="listing-layout">
        <PhotoGallery
          class="listing-layout__gallery"
          :bucket="PHOTO_BUCKETS.parts"
          :photo-paths="part.photoPaths"
          :title="part.title"
        >
          <template #empty><PartListingCover :part="part" /></template>
        </PhotoGallery>

        <aside class="listing-layout__aside">
          <section class="glass-card panel price-card">
            <div class="tag-row">
              <BaseTag :tone="seller.tone">
                <component :is="seller.icon" :size="12" /> {{ seller.label }}
              </BaseTag>
              <BaseTag tone="amber"
                ><Cog :size="12" /> {{ partCategoryLabel(part.category) }}</BaseTag
              >
              <BaseTag tone="blue">{{ part.brand }}</BaseTag>
              <BaseTag v-if="part.chassis" tone="purple">{{ part.chassis }}</BaseTag>
            </div>
            <div class="title-row">
              <div class="price price--large">{{ formatPrice(part.price) }}</div>
              <SaveButton :kind="SAVED_ITEM_KINDS.partListing" :item-id="part.id" with-label />
            </div>
            <h1>{{ part.title }}</h1>
            <p class="price-card__meta">
              <span><MapPin :size="14" /> {{ part.state }}</span>
              <span title="When it was listed"
                ><Clock :size="14" /> {{ formatTimeAgo(part.createdAt) }}</span
              >
            </p>

            <div v-if="isMine" class="price-card__owner">
              <BaseButton :to="{ name: 'edit-part-listing', params: { id: part.id } }">
                <Pencil :size="15" /> Edit part
              </BaseButton>
              <BaseButton :to="{ name: 'my-part-listings' }" variant="ghost">
                My part listings
              </BaseButton>
            </div>
          </section>

          <SellerContact
            v-if="part.contactPhone"
            :lister="listedBySeller(part)"
            :phone="part.contactPhone"
            :item-title="part.title"
          />
          <p v-else class="notice">This is a sample part, so it has no seller to contact.</p>
          <RateSellerPanel listing-kind="part" :listing="part" @changed="handlePurchaseChanged" />
          <ReportForm v-if="part.userId && !isMine" kind="part" :item-id="part.id" />
        </aside>

        <SpecTiles class="listing-layout__facts" :items="facts" />

        <section v-if="part.description" class="glass-card panel listing-layout__description">
          <h2>Description</h2>
          <p class="seller-text">{{ part.description }}</p>
        </section>

        <ReviewsPanel
          v-if="part.userId"
          class="listing-layout__reviews"
          kind="purchase"
          :reviews="sellerReviews"
          :title="`What buyers say about ${part.sellerName}`"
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
