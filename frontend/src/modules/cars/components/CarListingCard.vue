<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import BaseCard from '@/shared/components/BaseCard.vue'
import ListedBy from '@/modules/reviews/components/ListedBy.vue'
import SaveButton from '@/modules/saved/components/SaveButton.vue'
import CarListingCover from '@/modules/cars/components/CarListingCover.vue'
import { transmissionLabel } from '@/modules/cars/constants/cars'
import { PHOTO_BUCKETS } from '@backend/shared/storageBuckets'
import { getPhotoUrl } from '@backend/shared/photoService'
import { SAVED_ITEM_KINDS } from '@backend/saved/savedItemService'
import { formatDate, formatMileage, formatPrice, keepHyphens } from '@/shared/utils/format'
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

const isLive = computed(() => props.car.status === 'active' && !isExpired(props.car))
const statusText = computed(() => {
  if (props.car.status === 'sold') return 'Sold'
  return isLive.value ? `Active until ${formatDate(props.car.expiresAt)}` : 'Expired'
})

const detailRoute = computed(() => ({ name: 'car-listing-detail', params: { id: props.car.id } }))
</script>

<template>
  <BaseCard>
    <template #media>
      <RouterLink :to="detailRoute" class="card-photo">
        <img v-if="photoUrl" :src="photoUrl" :alt="car.title" loading="lazy" />
        <CarListingCover v-else :car="car" />
        <span v-if="showStatus" class="status-pill" :class="{ 'status-pill--active': isLive }">
          {{ statusText }}
        </span>
      </RouterLink>
    </template>

    <div class="title-row">
      <h3 class="card-title">
        <RouterLink :to="detailRoute">{{ keepHyphens(car.title) }}</RouterLink>
      </h3>
      <SaveButton :kind="SAVED_ITEM_KINDS.carListing" :item-id="car.id" />
    </div>
    <div class="card-meta">
      <span>
        {{
          [car.chassis, car.year, formatMileage(car.mileageKm), transmissionLabel(car.transmission)]
            .filter(Boolean)
            .join(' · ')
        }}
      </span>
      <span>{{ car.state }}</span>
    </div>
    <div class="price">{{ formatPrice(car.price) }}</div>

    <ListedBy compact v-bind="listedBySeller(car)" />

    <template v-if="$slots.actions" #footer>
      <slot name="actions" />
    </template>
  </BaseCard>
</template>
