<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { CarFront, MapPin } from 'lucide-vue-next'
import BaseTag from '@/components/common/BaseTag.vue'
import { SELLER_TYPES, transmissionLabel } from '@/constants/cars'
import { getPhotoUrl } from '@/services/photoService'
import { formatPrice } from '@/utils/format'

// One car in a list. The photo and title link to the car's page.
// Pages can add buttons by filling the "actions" slot (used on My Listings).
const props = defineProps({
  listing: { type: Object, required: true },
  showStatus: { type: Boolean, default: false },
})

const photoUrl = computed(() =>
  props.listing.photoPaths.length ? getPhotoUrl(props.listing.photoPaths[0]) : null,
)

const statusText = computed(() => {
  if (props.listing.status === 'sold') return 'Sold'
  if (new Date(props.listing.expiresAt) < new Date()) return 'Expired'
  return 'Active'
})

const detailRoute = computed(() => ({ name: 'car-detail', params: { id: props.listing.id } }))
</script>

<template>
  <article class="listing-card">
    <RouterLink :to="detailRoute" class="listing-card__photo">
      <img v-if="photoUrl" :src="photoUrl" :alt="listing.title" loading="lazy" />
      <span v-else class="listing-card__no-photo"><CarFront :size="44" /></span>
    </RouterLink>

    <div class="listing-card__body">
      <div class="listing-card__price">{{ formatPrice(listing.price) }}</div>
      <h3>
        <RouterLink :to="detailRoute">{{ listing.title }}</RouterLink>
      </h3>
      <div class="listing-card__meta">
        {{ listing.year }} · {{ listing.mileageKm.toLocaleString('en-MY') }} km ·
        {{ transmissionLabel(listing.transmission) }}
        <br />
        <MapPin :size="14" /> {{ listing.locationState }}
      </div>
      <BaseTag :tone="listing.sellerType === 'dealer' ? 'purple' : 'neutral'">
        {{ SELLER_TYPES[listing.sellerType] }}
      </BaseTag>
      <BaseTag v-if="listing.chassis" tone="blue">{{ listing.chassis }}</BaseTag>
      <BaseTag v-if="showStatus" :tone="statusText === 'Active' ? 'teal' : 'amber'">
        {{ statusText }}
      </BaseTag>
      <slot name="actions" />
    </div>
  </article>
</template>

<style scoped>
.listing-card {
  background: var(--color-card);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-card);
  overflow: hidden;
  transition:
    transform 0.15s,
    box-shadow 0.15s;
}

.listing-card:hover {
  transform: translateY(-3px);
  box-shadow: var(--shadow-card-hover);
}

.listing-card__photo {
  display: block;
  aspect-ratio: 4 / 3;
  background: var(--color-surface-alt);
}

.listing-card__photo img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.listing-card__no-photo {
  display: grid;
  place-items: center;
  height: 100%;
  font-size: 40px;
}

.listing-card__body {
  padding: 14px;
}

.listing-card__price {
  font-size: 20px;
  font-weight: 800;
  color: var(--color-accent);
}

h3 {
  margin: var(--space-1) 0;
  font-size: 16px;
}

h3 a {
  text-decoration: none;
}

.listing-card__meta {
  color: var(--color-text-muted);
  font-size: 13px;
  margin-bottom: var(--space-2);
}
</style>
