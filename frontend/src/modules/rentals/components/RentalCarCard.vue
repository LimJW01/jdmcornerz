<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { MapPin, Users } from 'lucide-vue-next'
import BaseCard from '@/shared/components/BaseCard.vue'
import BaseTag from '@/shared/components/BaseTag.vue'
import ListedBy from '@/modules/reviews/components/ListedBy.vue'
import CarListingCover from '@/modules/cars/components/CarListingCover.vue'
import { transmissionLabel } from '@/modules/cars/constants/cars'
import { PHOTO_BUCKETS } from '@backend/shared/storageBuckets'
import { getPhotoUrl } from '@backend/shared/photoService'
import { formatPrice } from '@/shared/utils/format'
import { listedByRentalCar } from '@/modules/reviews/utils/listedBy'

// One car for rent in a list. The photo and title link to the car's page.
// Pages can add buttons by filling the "actions" slot (used on My rentals).
const props = defineProps({
  car: { type: Object, required: true },
  showStatus: { type: Boolean, default: false },
})

const photoUrl = computed(() =>
  props.car.photoPaths.length ? getPhotoUrl(PHOTO_BUCKETS.cars, props.car.photoPaths[0]) : null,
)

const detailRoute = computed(() => ({ name: 'rental-car-detail', params: { id: props.car.id } }))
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
          :class="{ 'status-pill--active': car.isAvailable }"
        >
          {{ car.isAvailable ? 'Open for bookings' : 'Paused' }}
        </span>
      </RouterLink>
    </template>

    <div class="price">
      {{ formatPrice(car.dailyRate) }}<span class="rental-car-card__per"> / day</span>
    </div>
    <h3 class="card-title rental-car-card__title">
      <RouterLink :to="detailRoute">{{ car.title }}</RouterLink>
    </h3>
    <div class="card-meta">
      <span>
        {{ car.year }} · {{ transmissionLabel(car.transmission) }} · <Users :size="14" />
        {{ car.seats }}
      </span>
      <span><MapPin :size="14" /> {{ car.pickupArea }}, {{ car.state }}</span>
    </div>

    <div class="rental-car-card__tags tag-row">
      <BaseTag v-if="car.minDays > 1" tone="blue">Min {{ car.minDays }} days</BaseTag>
      <BaseTag v-if="car.deposit" tone="neutral">Deposit {{ formatPrice(car.deposit) }}</BaseTag>
      <BaseTag tone="purple">Offers welcome</BaseTag>
    </div>

    <ListedBy compact v-bind="listedByRentalCar(car)" />

    <template v-if="$slots.actions" #footer>
      <slot name="actions" />
    </template>
  </BaseCard>
</template>

<style scoped>
.rental-car-card__per {
  font-size: 14px;
  font-weight: 600;
  color: var(--color-text-muted);
}

.rental-car-card__title {
  min-height: 2.4em; /* room for two lines so cards line up */
}

.rental-car-card__tags {
  margin-top: auto;
  padding-top: var(--space-2);
}
</style>
