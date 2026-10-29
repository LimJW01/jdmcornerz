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
import CarListingCover from '@/components/cars/CarListingCover.vue'
import ReportCarListingForm from '@/components/cars/ReportCarListingForm.vue'
import { useAsyncData } from '@/composables/useAsyncData'
import { usePageTitle } from '@/composables/usePageTitle'
import { useAuth } from '@/composables/useAuth'
import { SELLER_TYPES, transmissionLabel } from '@/constants/cars'
import { PHOTO_BUCKETS } from '@/constants/photos'
import { fetchCarListingById } from '@/services/carListingService'
import { SAVED_ITEM_KINDS } from '@/services/savedItemService'
import { formatMileage, formatPrice } from '@/utils/format'
import { isExpired } from '@/utils/expiry'

// One car for sale: photos, details, seller contact, and (for the seller) edit links.

const route = useRoute()
const { user } = useAuth()

const { data: car, loading, error } = useAsyncData(() => fetchCarListingById(route.params.id), null)
usePageTitle(() => car.value?.title)

const isMine = computed(() => !!car.value && car.value.userId === user.value?.id)
const isSold = computed(() => car.value?.status === 'sold')
const hasExpired = computed(() => !!car.value && isExpired(car.value))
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
    <EmptyState v-else-if="!car">
      This listing is not available. It may have been sold or removed.
    </EmptyState>

    <div v-else class="detail-layout">
      <p v-if="isSold" class="notice detail-layout__full">This car is marked as sold.</p>
      <p v-else-if="hasExpired" class="notice detail-layout__full">
        This listing has expired and is hidden from other visitors.
      </p>

      <PhotoGallery :bucket="PHOTO_BUCKETS.cars" :photo-paths="car.photoPaths" :title="car.title">
        <template #empty><CarListingCover :car="car" /></template>
      </PhotoGallery>

      <div class="detail-stack">
        <section class="glass-card panel">
          <div class="title-row">
            <div class="price price--large">{{ formatPrice(car.price) }}</div>
            <SaveButton :kind="SAVED_ITEM_KINDS.carListing" :item-id="car.id" with-label />
          </div>
          <h1>{{ car.title }}</h1>

          <dl class="spec-list">
            <dt>Brand / model</dt>
            <dd>{{ car.brand }} {{ car.model }}</dd>
            <template v-if="car.chassis">
              <dt>Chassis</dt>
              <dd>{{ car.chassis }}</dd>
            </template>
            <dt>Year</dt>
            <dd>{{ car.year }}</dd>
            <dt>Mileage</dt>
            <dd>{{ formatMileage(car.mileageKm) }}</dd>
            <dt>Transmission</dt>
            <dd>{{ transmissionLabel(car.transmission) }}</dd>
            <dt>Location</dt>
            <dd>{{ car.state }}</dd>
          </dl>
        </section>

        <SellerContact
          :name="car.sellerName"
          :phone="car.contactPhone"
          :item-title="car.title"
          :label="SELLER_TYPES[car.sellerType]"
          :label-tone="car.sellerType === 'dealer' ? 'purple' : 'neutral'"
        />

        <div v-if="isMine" class="button-row">
          <BaseButton :to="{ name: 'edit-car-listing', params: { id: car.id } }" variant="ghost">
            Edit listing
          </BaseButton>
          <BaseButton :to="{ name: 'my-car-listings' }" variant="ghost">My car listings</BaseButton>
        </div>
        <ReportCarListingForm v-else :car-listing-id="car.id" />
      </div>

      <section v-if="car.description" class="glass-card panel detail-layout__full">
        <h2>Description</h2>
        <p class="seller-text">{{ car.description }}</p>
      </section>
    </div>
  </section>
</template>
