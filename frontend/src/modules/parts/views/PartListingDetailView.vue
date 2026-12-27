<script setup>
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { ArrowLeft, Clock, MapPin, Pencil, SearchX, TriangleAlert } from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import EmptyState from '@/shared/components/EmptyState.vue'
import LoadingSkeleton from '@/shared/components/LoadingSkeleton.vue'
import PhotoGallery from '@/shared/components/PhotoGallery.vue'
import SaveButton from '@/modules/saved/components/SaveButton.vue'
import SellerContact from '@/modules/reviews/components/SellerContact.vue'
import SpecSheet from '@/shared/components/SpecSheet.vue'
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
import { fetchPartListingById } from '@backend/parts/partListingService'
import { SAVED_ITEM_KINDS } from '@backend/saved/savedItemService'
import { formatPrice, formatTimeAgo } from '@/shared/utils/format'
import { listedBySeller } from '@/modules/reviews/utils/listedBy'
import { t } from '@/shared/composables/useLanguage'

// One part for sale: photos, the details, the description and what buyers say about the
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

const { reviews: sellerReviews, reload: reloadSellerReviews } = useSellerReviews(part)

// A sale was confirmed (the part is now sold) or the seller was rated.
async function handlePurchaseChanged() {
  part.value = await fetchPartListingById(route.params.id)
  reloadSellerReviews()
}

const facts = computed(() => [
  { label: t('Type'), value: partCategoryLabel(part.value.category) },
  { label: t('Fits'), value: `${part.value.brand} ${part.value.chassis}`.trim() },
  { label: t('Engine'), value: part.value.engine },
  { label: t('Grade'), value: part.value.grade },
  { label: t('Location'), value: t(part.value.state) },
  { label: t('What is included'), value: part.value.includes, wide: true },
])
</script>

<template>
  <section>
    <RouterLink :to="{ name: 'part-listings' }" class="back-link">
      <ArrowLeft :size="16" /> {{ t('All parts') }}
    </RouterLink>

    <LoadingSkeleton v-if="loading" layout="page" />
    <EmptyState v-else-if="error" tone="error" :icon="TriangleAlert">
      {{ t('Could not load this part. Please try again later.') }}
    </EmptyState>
    <EmptyState
      v-else-if="!part"
      :icon="SearchX"
      title-tag="h1"
      :title="t('This part is not available')"
    >
      {{ t('It may have been sold or removed.') }}
      <template #actions>
        <BaseButton :to="{ name: 'part-listings' }">{{ t('See all parts') }}</BaseButton>
      </template>
    </EmptyState>

    <template v-else>
      <p v-if="part.status === 'sold'" class="notice listing-notice">
        {{ t('This part is marked as sold.') }}
      </p>

      <div class="listing-layout open-sections">
        <PhotoGallery
          class="listing-layout__gallery"
          :bucket="PHOTO_BUCKETS.parts"
          :photo-paths="part.photoPaths"
          :title="part.title"
        >
          <template #empty><PartListingCover :part="part" /></template>
        </PhotoGallery>

        <aside class="listing-layout__aside">
          <section class="surface-card panel price-card">
            <h1 class="name-title">{{ part.title }}</h1>
            <div class="title-row">
              <div class="price price--large">{{ formatPrice(part.price) }}</div>
              <SaveButton :kind="SAVED_ITEM_KINDS.partListing" :item-id="part.id" with-label />
            </div>
            <p class="price-card__meta">
              <span><MapPin :size="14" /> {{ t(part.state) }}</span>
              <span :title="t('When it was listed')"
                ><Clock :size="14" /> {{ formatTimeAgo(part.createdAt) }}</span
              >
            </p>

            <div v-if="isMine" class="price-card__owner">
              <BaseButton :to="{ name: 'edit-part-listing', params: { id: part.id } }">
                <Pencil :size="15" /> {{ t('Edit part') }}
              </BaseButton>
              <BaseButton :to="{ name: 'my-part-listings' }" variant="ghost">
                {{ t('My part listings') }}
              </BaseButton>
            </div>
          </section>

          <SellerContact
            v-if="part.contactPhone"
            :lister="listedBySeller(part)"
            :phone="part.contactPhone"
            :item-title="part.title"
          />
          <p v-else class="notice">
            {{ t('This is a sample part, so it has no seller to contact.') }}
          </p>
          <RateSellerPanel listing-kind="part" :listing="part" @changed="handlePurchaseChanged" />
          <ReportForm v-if="part.userId && !isMine" kind="part" :item-id="part.id" />
        </aside>

        <SpecSheet class="listing-layout__facts" :items="facts" />

        <section v-if="part.description" class="surface-card panel listing-layout__description">
          <h2>{{ t('Description') }}</h2>
          <p class="seller-text">{{ part.description }}</p>
        </section>

        <ReviewsPanel
          v-if="part.userId"
          class="listing-layout__reviews"
          kind="purchase"
          :reviews="sellerReviews"
          :title="t('What buyers say about {sellerName}', { sellerName: part.sellerName })"
          :empty-text="
            t('Bought from this seller? Tap “I bought this”, and rate them once they confirm.')
          "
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
