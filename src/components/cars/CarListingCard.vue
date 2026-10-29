<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { CalendarDays, CarFront, MapPin } from 'lucide-vue-next'
import BaseCard from '@/components/common/BaseCard.vue'
import BaseTag from '@/components/common/BaseTag.vue'
import CardMedia from '@/components/common/CardMedia.vue'
import SaveButton from '@/components/common/SaveButton.vue'
import { SELLER_TYPES, transmissionLabel } from '@/constants/cars'
import { PHOTO_BUCKETS } from '@/constants/photos'
import { getPhotoUrl } from '@/services/photoService'
import { SAVED_ITEM_KINDS } from '@/services/savedItemService'
import { formatMileage, formatPrice } from '@/utils/format'
import { isExpired } from '@/utils/expiry'

// One car in a list. The photo and title link to the car's page.
// Pages can add buttons by filling the "actions" slot (used on My car listings).
const props = defineProps({
  car: { type: Object, required: true },
  showStatus: { type: Boolean, default: false },
})

const photoUrl = computed(() =>
  props.car.photoPaths.length ? getPhotoUrl(PHOTO_BUCKETS.cars, props.car.photoPaths[0]) : null,
)

const statusText = computed(() => {
  if (props.car.status === 'sold') return 'Sold'
  if (isExpired(props.car)) return 'Expired'
  return 'Active'
})

const detailRoute = computed(() => ({ name: 'car-detail', params: { id: props.car.id } }))
</script>

<template>
  <BaseCard>
    <template #media>
      <RouterLink :to="detailRoute" class="card-photo">
        <img v-if="photoUrl" :src="photoUrl" :alt="car.title" loading="lazy" />
        <CardMedia
          v-else
          :tone="car.id"
          :icon="CarFront"
          :monogram="car.chassis || car.brand"
          :badge="String(car.year)"
          :badge-icon="CalendarDays"
        />
        <span
          v-if="showStatus"
          class="status-pill"
          :class="{ 'status-pill--active': statusText === 'Active' }"
        >
          {{ statusText }}
        </span>
      </RouterLink>
    </template>

    <div class="title-row">
      <div class="price">{{ formatPrice(car.price) }}</div>
      <SaveButton :kind="SAVED_ITEM_KINDS.carListing" :item-id="car.id" />
    </div>
    <h3 class="card-title car-listing-card__title">
      <RouterLink :to="detailRoute">{{ car.title }}</RouterLink>
    </h3>
    <div class="card-meta">
      <span>
        {{ car.year }} · {{ formatMileage(car.mileageKm) }} ·
        {{ transmissionLabel(car.transmission) }}
      </span>
      <span><MapPin :size="14" /> {{ car.state }}</span>
    </div>

    <div class="car-listing-card__tags tag-row">
      <BaseTag :tone="car.sellerType === 'dealer' ? 'purple' : 'neutral'">
        {{ SELLER_TYPES[car.sellerType] }}
      </BaseTag>
      <BaseTag v-if="car.chassis" tone="blue">{{ car.chassis }}</BaseTag>
    </div>

    <template v-if="$slots.actions" #footer>
      <slot name="actions" />
    </template>
  </BaseCard>
</template>

<style scoped>
.car-listing-card__title {
  min-height: 2.4em; /* room for two lines so cards line up */
}

.car-listing-card__tags {
  margin-top: auto;
  padding-top: var(--space-2);
}
</style>
