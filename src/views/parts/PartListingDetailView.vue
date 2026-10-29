<script setup>
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { ArrowLeft, TriangleAlert } from 'lucide-vue-next'
import BaseButton from '@/components/common/BaseButton.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import LoadingSkeleton from '@/components/common/LoadingSkeleton.vue'
import PhotoGallery from '@/components/common/PhotoGallery.vue'
import SaveButton from '@/components/common/SaveButton.vue'
import SellerContact from '@/components/common/SellerContact.vue'
import PartListingCover from '@/components/parts/PartListingCover.vue'
import { useAsyncData } from '@/composables/useAsyncData'
import { usePageTitle } from '@/composables/usePageTitle'
import { useAuth } from '@/composables/useAuth'
import { partCategoryLabel } from '@/constants/parts'
import { PHOTO_BUCKETS } from '@/constants/photos'
import { fetchPartListingById } from '@/services/partListingService'
import { SAVED_ITEM_KINDS } from '@/services/savedItemService'
import { formatPrice } from '@/utils/format'

// One part for sale: photos, details, seller contact, and (for the seller) edit links.

const route = useRoute()
const { user } = useAuth()

const {
  data: part,
  loading,
  error,
} = useAsyncData(() => fetchPartListingById(route.params.id), null)
usePageTitle(() => part.value?.title)

const isMine = computed(() => !!part.value && part.value.userId === user.value?.id)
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
    <EmptyState v-else-if="!part">
      This part is not available. It may have been sold or removed.
    </EmptyState>

    <div v-else class="detail-layout">
      <p v-if="part.status === 'sold'" class="notice detail-layout__full">
        This part is marked as sold.
      </p>

      <PhotoGallery
        :bucket="PHOTO_BUCKETS.parts"
        :photo-paths="part.photoPaths"
        :title="part.title"
      >
        <template #empty><PartListingCover :part="part" /></template>
      </PhotoGallery>

      <div class="detail-stack">
        <section class="glass-card panel">
          <div class="title-row">
            <div class="price price--large">{{ formatPrice(part.price) }}</div>
            <SaveButton :kind="SAVED_ITEM_KINDS.partListing" :item-id="part.id" with-label />
          </div>
          <h1>{{ part.title }}</h1>

          <dl class="spec-list">
            <dt>Type</dt>
            <dd>{{ partCategoryLabel(part.category) }}</dd>
            <dt>Fits</dt>
            <dd>{{ part.brand }} {{ part.chassis }}</dd>
            <template v-if="part.engine">
              <dt>Engine</dt>
              <dd>{{ part.engine }}</dd>
            </template>
            <template v-if="part.grade">
              <dt>Grade</dt>
              <dd>{{ part.grade }}</dd>
            </template>
            <template v-if="part.includes">
              <dt>Includes</dt>
              <dd>{{ part.includes }}</dd>
            </template>
            <dt>Location</dt>
            <dd>{{ part.state }}</dd>
          </dl>
        </section>

        <SellerContact
          v-if="part.contactPhone"
          :name="part.sellerName"
          :phone="part.contactPhone"
          :item-title="part.title"
        />
        <p v-else class="notice">This is a sample part, so it has no seller to contact.</p>

        <div v-if="isMine" class="button-row">
          <BaseButton :to="{ name: 'edit-part-listing', params: { id: part.id } }" variant="ghost">
            Edit part
          </BaseButton>
          <BaseButton :to="{ name: 'my-part-listings' }" variant="ghost"
            >My part listings</BaseButton
          >
        </div>
      </div>

      <section v-if="part.description" class="glass-card panel detail-layout__full">
        <h2>Description</h2>
        <p class="seller-text">{{ part.description }}</p>
      </section>
    </div>
  </section>
</template>
