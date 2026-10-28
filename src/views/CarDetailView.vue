<script setup>
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { ArrowLeft, MessageCircle, Phone, TriangleAlert } from 'lucide-vue-next'
import BaseButton from '@/components/common/BaseButton.vue'
import BaseTag from '@/components/common/BaseTag.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import ListingGallery from '@/components/listings/ListingGallery.vue'
import ReportListingForm from '@/components/listings/ReportListingForm.vue'
import { useAsyncData } from '@/composables/useAsyncData'
import { useAuth } from '@/composables/useAuth'
import { SELLER_TYPES, transmissionLabel } from '@/constants/cars'
import { fetchListingById } from '@/services/listingService'
import { formatMileage, formatPrice } from '@/utils/format'
import { isListingExpired } from '@/utils/listing'
import { toTelLink, toWhatsAppLink } from '@/utils/phone'

// One car for sale: photos, details, seller contact, and (for the seller) edit links.

const route = useRoute()
const { user } = useAuth()

const {
  data: listing,
  loading,
  error,
} = useAsyncData(() => fetchListingById(route.params.id), null)

const isMine = computed(() => !!listing.value && listing.value.userId === user.value?.id)
const isSold = computed(() => listing.value?.status === 'sold')
const isExpired = computed(() => !!listing.value && isListingExpired(listing.value))

const whatsAppLink = computed(() =>
  toWhatsAppLink(
    listing.value.contactPhone,
    `Hi, I'm interested in your ${listing.value.title} on JDM Cornerz.`,
  ),
)
</script>

<template>
  <section>
    <RouterLink :to="{ name: 'cars' }" class="back-link"
      ><ArrowLeft :size="16" /> All cars</RouterLink
    >

    <EmptyState v-if="loading" loading>Loading...</EmptyState>
    <EmptyState v-else-if="error" tone="error" :icon="TriangleAlert">
      Could not load this car. Please try again later.
    </EmptyState>
    <EmptyState v-else-if="!listing">
      This listing is not available. It may have been sold or removed.
    </EmptyState>

    <div v-else class="car-detail">
      <p v-if="isSold" class="notice car-detail__notice">This car is marked as sold.</p>
      <p v-else-if="isExpired" class="notice car-detail__notice">
        This listing has expired and is hidden from other visitors.
      </p>

      <ListingGallery :photo-paths="listing.photoPaths" :title="listing.title" />

      <div class="car-detail__info">
        <div class="price car-detail__price">{{ formatPrice(listing.price) }}</div>
        <h1>{{ listing.title }}</h1>

        <dl class="car-detail__specs">
          <dt>Brand / model</dt>
          <dd>{{ listing.brand }} {{ listing.model }}</dd>
          <template v-if="listing.chassis">
            <dt>Chassis</dt>
            <dd>{{ listing.chassis }}</dd>
          </template>
          <dt>Year</dt>
          <dd>{{ listing.year }}</dd>
          <dt>Mileage</dt>
          <dd>{{ formatMileage(listing.mileageKm) }}</dd>
          <dt>Transmission</dt>
          <dd>{{ transmissionLabel(listing.transmission) }}</dd>
          <dt>Location</dt>
          <dd>{{ listing.state }}</dd>
        </dl>

        <section class="car-detail__seller glass-card">
          <h2>Seller</h2>
          <p>
            {{ listing.sellerName }}
            <BaseTag :tone="listing.sellerType === 'dealer' ? 'purple' : 'neutral'">
              {{ SELLER_TYPES[listing.sellerType] }}
            </BaseTag>
          </p>
          <div class="button-row">
            <BaseButton :href="whatsAppLink" target="_blank" rel="noopener noreferrer">
              <MessageCircle :size="16" /> WhatsApp
            </BaseButton>
            <BaseButton :href="toTelLink(listing.contactPhone)" variant="ghost">
              <Phone :size="16" /> {{ listing.contactPhone }}
            </BaseButton>
          </div>
          <p class="car-detail__safety">
            Stay safe: inspect the car in person, and never pay a deposit before seeing it.
          </p>
        </section>

        <div v-if="isMine" class="button-row">
          <BaseButton :to="{ name: 'edit-listing', params: { id: listing.id } }" variant="ghost">
            Edit listing
          </BaseButton>
          <BaseButton :to="{ name: 'my-listings' }" variant="ghost">My listings</BaseButton>
        </div>
        <ReportListingForm v-else :listing-id="listing.id" />
      </div>

      <section v-if="listing.description" class="car-detail__description">
        <h2>Description</h2>
        <p>{{ listing.description }}</p>
      </section>
    </div>
  </section>
</template>

<style scoped>
.car-detail {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: var(--space-6);
  align-items: start;
}

.car-detail__notice {
  grid-column: 1 / -1;
}

.car-detail__price {
  font-size: 28px;
}

h1 {
  margin: var(--space-1) 0 var(--space-3);
}

h2 {
  font-size: 16px;
  margin: 0 0 var(--space-2);
}

.car-detail__specs {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: var(--space-1) var(--space-4);
  margin: 0 0 var(--space-4);
  font-size: 14px;
}

dt {
  color: var(--color-text-muted);
}

dd {
  margin: 0;
}

.car-detail__seller {
  padding: var(--space-4);
  margin-bottom: var(--space-4);
}

.car-detail__safety {
  margin: var(--space-2) 0 0;
  font-size: 13px;
  color: var(--color-text-muted);
}

.car-detail__description {
  grid-column: 1 / -1;
}

.car-detail__description p {
  white-space: pre-line;
  margin: 0;
}
</style>
