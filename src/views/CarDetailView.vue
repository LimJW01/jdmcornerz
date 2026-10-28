<script setup>
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { MessageCircle, Phone, TriangleAlert } from 'lucide-vue-next'
import BaseButton from '@/components/common/BaseButton.vue'
import BaseTag from '@/components/common/BaseTag.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import ListingGallery from '@/components/listings/ListingGallery.vue'
import ReportListingButton from '@/components/listings/ReportListingButton.vue'
import { useAsyncData } from '@/composables/useAsyncData'
import { useAuth } from '@/composables/useAuth'
import { SELLER_TYPES, transmissionLabel } from '@/constants/cars'
import { fetchListingById } from '@/services/listingService'
import { formatPrice } from '@/utils/format'
import { toTelLink, toWhatsAppLink } from '@/utils/phone'

const route = useRoute()
const { user } = useAuth()

const {
  data: listing,
  loading,
  error,
} = useAsyncData(() => fetchListingById(route.params.id), null)

const isMine = computed(() => !!listing.value && listing.value.userId === user.value?.id)
const isSold = computed(() => listing.value?.status === 'sold')
const isExpired = computed(() => !!listing.value && new Date(listing.value.expiresAt) < new Date())

const whatsAppLink = computed(() =>
  toWhatsAppLink(
    listing.value.contactPhone,
    `Hi, I'm interested in your ${listing.value.title} on JDM Cornerz.`,
  ),
)
</script>

<template>
  <section>
    <p class="back-link"><RouterLink :to="{ name: 'cars' }">← All cars</RouterLink></p>

    <EmptyState v-if="loading" loading>Loading...</EmptyState>
    <EmptyState v-else-if="error" tone="error" :icon="TriangleAlert">
      Could not load this car. Please try again later.
    </EmptyState>
    <EmptyState v-else-if="!listing">
      This listing is not available. It may have been sold or removed.
    </EmptyState>

    <div v-else class="car-detail">
      <p v-if="isSold" class="car-detail__notice">This car is marked as sold.</p>
      <p v-else-if="isExpired" class="car-detail__notice">
        This listing has expired and is hidden from other visitors.
      </p>

      <ListingGallery :photo-paths="listing.photoPaths" :title="listing.title" />

      <div class="car-detail__info">
        <div class="car-detail__price">{{ formatPrice(listing.price) }}</div>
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
          <dd>{{ listing.mileageKm.toLocaleString('en-MY') }} km</dd>
          <dt>Transmission</dt>
          <dd>{{ transmissionLabel(listing.transmission) }}</dd>
          <dt>Location</dt>
          <dd>{{ listing.locationState }}</dd>
        </dl>

        <section class="car-detail__seller">
          <h2>Seller</h2>
          <p>
            {{ listing.sellerName }}
            <BaseTag :tone="listing.sellerType === 'dealer' ? 'purple' : 'neutral'">
              {{ SELLER_TYPES[listing.sellerType] }}
            </BaseTag>
          </p>
          <a class="contact-link" :href="whatsAppLink" target="_blank" rel="noopener noreferrer">
            <MessageCircle :size="16" /> WhatsApp
          </a>
          <a class="contact-link contact-link--ghost" :href="toTelLink(listing.contactPhone)">
            <Phone :size="16" /> {{ listing.contactPhone }}
          </a>
          <p class="car-detail__safety">
            Stay safe: inspect the car in person, and never pay a deposit before seeing it.
          </p>
        </section>

        <div v-if="isMine">
          <BaseButton :to="{ name: 'edit-listing', params: { id: listing.id } }" variant="ghost">
            Edit listing
          </BaseButton>
          <BaseButton :to="{ name: 'my-listings' }" variant="ghost">My listings</BaseButton>
        </div>
        <ReportListingButton v-else :listing-id="listing.id" />
      </div>

      <section v-if="listing.description" class="car-detail__description">
        <h2>Description</h2>
        <p>{{ listing.description }}</p>
      </section>
    </div>
  </section>
</template>

<style scoped>
.back-link {
  margin: 0 0 var(--space-3);
  font-size: 14px;
}

.car-detail {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: var(--space-6);
  align-items: start;
}

.car-detail__notice {
  grid-column: 1 / -1;
  margin: 0;
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-md);
  background: var(--color-warning-bg);
  border: 1px solid var(--color-warning-border);
  color: var(--color-warning-text);
  font-size: 14px;
}

.car-detail__price {
  font-size: 26px;
  font-weight: 800;
  color: var(--color-accent);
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
  background: var(--color-card);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-card);
  padding: var(--space-4);
  margin-bottom: var(--space-4);
}

.contact-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-weight: 600;
  padding: 9px 14px;
  margin: 0 var(--space-2) var(--space-2) 0;
  border-radius: var(--radius-md);
  background: var(--color-accent);
  color: var(--color-on-accent);
  text-decoration: none;
  font-size: 14px;
}

.contact-link--ghost {
  background: none;
  border: 1px solid var(--color-border);
  color: var(--color-text);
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
