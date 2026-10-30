<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { MapPin } from 'lucide-vue-next'
import BaseCard from '@/shared/components/BaseCard.vue'
import BaseTag from '@/shared/components/BaseTag.vue'
import ListedBy from '@/modules/reviews/components/ListedBy.vue'
import SaveButton from '@/modules/saved/components/SaveButton.vue'
import CarListingCover from '@/modules/cars/components/CarListingCover.vue'
import { transmissionLabel } from '@/modules/cars/constants/cars'
import { PHOTO_BUCKETS } from '@backend/shared/storageBuckets'
import { getPhotoUrl } from '@backend/shared/photoService'
import { SAVED_ITEM_KINDS } from '@backend/saved/savedItemService'
import { formatMileage, formatPrice } from '@/shared/utils/format'
import { isExpired } from '@/modules/cars/utils/expiry'
import { listedBySeller } from '@/modules/reviews/utils/listedBy'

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

const detailRoute = computed(() => ({ name: 'car-listing-detail', params: { id: props.car.id } }))
</script>

<template>
  <BaseCard>
    <template #media>
      <RouterLink :to="detailRoute" class="card-photo">
        <img v-if="photoUrl" :src="photoUrl" :alt="car.title" loading="lazy" />
        <CarListingCover v-else :car="car" />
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

    <div v-if="car.chassis" class="tag-row">
      <BaseTag tone="blue">{{ car.chassis }}</BaseTag>
    </div>

    <ListedBy class="car-listing-card__seller" compact v-bind="listedBySeller(car)" />

    <template v-if="$slots.actions" #footer>
      <slot name="actions" />
    </template>
  </BaseCard>
</template>

<style scoped>
.car-listing-card__title {
  min-height: 2.4em; /* room for two lines so cards line up */
}

.car-listing-card__seller {
  margin-top: auto;
}
</style>
