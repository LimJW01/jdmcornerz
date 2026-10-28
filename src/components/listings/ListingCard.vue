<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { CarFront, MapPin } from 'lucide-vue-next'
import BaseCard from '@/components/common/BaseCard.vue'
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
  <BaseCard>
    <template #media>
      <RouterLink :to="detailRoute" class="listing-photo">
        <img v-if="photoUrl" :src="photoUrl" :alt="listing.title" loading="lazy" />
        <span v-else class="listing-photo__none"><CarFront :size="44" /></span>
        <span v-if="showStatus" class="listing-photo__status" :data-status="statusText">
          {{ statusText }}
        </span>
      </RouterLink>
    </template>

    <div class="listing-price">{{ formatPrice(listing.price) }}</div>
    <h3 class="listing-title">
      <RouterLink :to="detailRoute">{{ listing.title }}</RouterLink>
    </h3>
    <div class="listing-meta">
      <span>
        {{ listing.year }} · {{ listing.mileageKm.toLocaleString('en-MY') }} km ·
        {{ transmissionLabel(listing.transmission) }}
      </span>
      <span><MapPin :size="14" /> {{ listing.locationState }}</span>
    </div>

    <div class="listing-tags">
      <BaseTag :tone="listing.sellerType === 'dealer' ? 'purple' : 'neutral'">
        {{ SELLER_TYPES[listing.sellerType] }}
      </BaseTag>
      <BaseTag v-if="listing.chassis" tone="blue">{{ listing.chassis }}</BaseTag>
    </div>

    <template v-if="$slots.actions" #footer>
      <slot name="actions" />
    </template>
  </BaseCard>
</template>

<style scoped>
.listing-photo {
  position: relative;
  display: block;
  aspect-ratio: 4 / 3;
  background: var(--color-surface-alt);
  color: var(--color-text-muted);
  overflow: hidden;
}

.listing-photo img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.4s;
}

.listing-photo:hover img {
  transform: scale(1.05);
}

.listing-photo__none {
  display: grid;
  place-items: center;
  height: 100%;
}

.listing-photo__status {
  position: absolute;
  top: var(--space-3);
  left: var(--space-3);
  padding: 4px 10px;
  border-radius: var(--radius-pill);
  background: rgba(22, 27, 51, 0.8);
  color: #fff;
  font-size: 12px;
  font-weight: 700;
}

.listing-photo__status[data-status='Active'] {
  background: rgba(10, 112, 102, 0.9);
}

.listing-price {
  font-family: var(--font-heading);
  font-size: 22px;
  font-weight: 800;
  color: var(--color-accent);
}

.listing-title {
  margin: 0;
  min-height: 2.4em; /* room for two lines so cards line up */
  font-size: 16px;
  line-height: 1.2;
}

.listing-title a {
  text-decoration: none;
}

.listing-title a:hover {
  color: var(--color-accent);
}

.listing-meta {
  display: flex;
  flex-direction: column;
  gap: 3px;
  color: var(--color-text-muted);
  font-size: 13px;
}

.listing-tags {
  margin-top: auto;
  padding-top: var(--space-2);
}

.listing-tags :deep(.base-tag) {
  margin: 0 6px 0 0;
}
</style>
