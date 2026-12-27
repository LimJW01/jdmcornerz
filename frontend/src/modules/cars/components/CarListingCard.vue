<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import BaseCard from '@/shared/components/BaseCard.vue'
import ListedBy from '@/modules/reviews/components/ListedBy.vue'
import SaveButton from '@/modules/saved/components/SaveButton.vue'
import CompareCheckbox from '@/modules/cars/components/CompareCheckbox.vue'
import CarListingCover from '@/modules/cars/components/CarListingCover.vue'
import { transmissionLabel } from '@/shared/constants/carOptions'
import { PHOTO_BUCKETS } from '@backend/shared/storageBuckets'
import { getPhotoUrl } from '@backend/shared/photoService'
import { SAVED_ITEM_KINDS } from '@backend/saved/savedItemService'
import { formatDate, formatMileage, formatPrice, keepHyphens } from '@/shared/utils/format'
import { isExpired } from '@/modules/cars/utils/expiry'
import { listedBySeller } from '@/modules/reviews/utils/listedBy'
import { t } from '@/shared/composables/useLanguage'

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
  if (props.car.status === 'sold') return t('Sold')
  return isLive.value
    ? t('Active until {date}', { date: formatDate(props.car.expiresAt) })
    : t('Expired')
})

// ruled in two columns, like the top of the car's sheet (CarSheet.vue)
const facts = computed(() => [
  { label: t('Chassis'), value: props.car.chassis || t('Not given') },
  { label: t('Year'), value: props.car.year },
  { label: t('Mileage'), value: formatMileage(props.car.mileageKm) },
  { label: t('Gearbox'), value: transmissionLabel(props.car.transmission) },
])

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
    <dl class="facts">
      <div v-for="{ label, value } in facts" :key="label">
        <dt>{{ label }}</dt>
        <dd>{{ value }}</dd>
      </div>
    </dl>
    <div class="price-row">
      <span class="price">{{ formatPrice(car.price) }}</span>
      <span class="price-row__state">{{ t(car.state) }}</span>
    </div>
    <CompareCheckbox v-if="!showStatus" :car-id="car.id" />

    <ListedBy compact v-bind="listedBySeller(car)" />

    <template v-if="$slots.actions" #footer>
      <slot name="actions" />
    </template>
  </BaseCard>
</template>

<style scoped>
.facts {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  margin: 0;
  border: solid var(--color-border);
  border-width: 1px 0;
}

.facts div {
  padding: 6px 0;
}

.facts div:nth-child(even) {
  padding-left: var(--space-3);
  border-left: 1px solid var(--color-border);
}

.facts div:nth-child(n + 3) {
  border-top: 1px solid var(--color-border);
}

.facts dt,
.price-row__state {
  color: var(--color-text-muted);
  font-size: 13px;
}

.facts dd {
  margin: 0;
  overflow-wrap: anywhere;
  font-variant-numeric: tabular-nums;
}

.price-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--space-3);
}
</style>
