<script setup>
import { computed } from 'vue'
import { ArrowLeft, Scale, TriangleAlert, X } from 'lucide-vue-next'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import BaseButton from '@/shared/components/BaseButton.vue'
import EmptyState from '@/shared/components/EmptyState.vue'
import LoadingSkeleton from '@/shared/components/LoadingSkeleton.vue'
import CarListingCover from '@/modules/cars/components/CarListingCover.vue'
import LoanTermsFields from '@/modules/cars/components/LoanTermsFields.vue'
import { useAsyncData } from '@/shared/composables/useAsyncData'
import { MAX_COMPARED_CARS, useCompareCars } from '@/modules/cars/composables/useCompareCars'
import { useLoanTerms } from '@/modules/cars/composables/useLoanTerms'
import { listedBySeller } from '@/modules/reviews/utils/listedBy'
import { transmissionLabel } from '@/shared/constants/carOptions'
import { formatMileage, formatPrice, formatReviewCount, keepHyphens } from '@/shared/utils/format'
import { fetchCarListingsByIds } from '@backend/cars/carListingService'
import { getPhotoUrl } from '@backend/shared/photoService'
import { PHOTO_BUCKETS } from '@backend/shared/storageBuckets'
import { t } from '@/shared/composables/useLanguage'

// Cars for sale side by side. The cars are in the address (/cars/compare?ids=12,15), so the page
// can be sent to a friend.

const route = useRoute()
const router = useRouter()
const { comparedIds } = useCompareCars()
const { estimateLoan } = useLoanTerms()

const ids = computed(() => {
  const numbers = String(route.query.ids ?? '').match(/\d{1,9}/g) ?? []
  return [...new Set(numbers.map(Number))].slice(0, MAX_COMPARED_CARS)
})

const { data, loading, error } = useAsyncData(async () => {
  const cars = await fetchCarListingsByIds(ids.value)
  // cars that were sold or removed since are no longer ticked either
  const gone = ids.value.filter((id) => !cars.some((car) => car.id === id))
  comparedIds.value = comparedIds.value.filter((id) => !gone.includes(id))
  return cars
})
const cars = computed(() =>
  ids.value.map((id) => data.value.find((car) => car.id === id)).filter(Boolean),
)
const goneCount = computed(() => ids.value.length - cars.value.length)

function sellerRating(car) {
  const { rating, reviewCount } = listedBySeller(car)
  return reviewCount
    ? `${rating.toFixed(1)} ★ (${formatReviewCount(reviewCount)})`
    : t('No reviews yet')
}

// `number` and `best`: the car with the lowest (or highest) number gets the `bestLabel`.
const ROWS = [
  {
    get label() {
      return t('Price')
    },
    text: (car) => formatPrice(car.price),
    number: (car) => car.price,
    best: Math.min,
    get bestLabel() {
      return t('Lowest')
    },
  },
  {
    get label() {
      return t('Loan a month')
    },
    text: (car) => {
      const estimate = estimateLoan(car.price)
      return estimate
        ? t('About {price}', { price: formatPrice(estimate.monthly) })
        : t('Fill in the loan below')
    },
  },
  {
    get label() {
      return t('Year')
    },
    text: (car) => car.year,
    number: (car) => car.year,
    best: Math.max,
    get bestLabel() {
      return t('Newest')
    },
  },
  {
    get label() {
      return t('Mileage')
    },
    text: (car) => formatMileage(car.mileageKm),
    number: (car) => car.mileageKm,
    best: Math.min,
    get bestLabel() {
      return t('Lowest')
    },
  },
  {
    get label() {
      return t('Gearbox')
    },
    text: (car) => transmissionLabel(car.transmission),
  },
  {
    get label() {
      return t('Chassis')
    },
    text: (car) => car.chassis || t('Not given'),
  },
  {
    get label() {
      return t('Location')
    },
    text: (car) => t(car.state),
  },
  {
    get label() {
      return t('Seller')
    },
    text: (car) => `${listedBySeller(car).name}, ${listedBySeller(car).label}`,
  },
  {
    get label() {
      return t('Seller rating')
    },
    text: sellerRating,
  },
]

// Nothing is marked when every car has the same number.
function isBest(row, car) {
  if (!row.best) return false
  const numbers = cars.value.map(row.number)
  return new Set(numbers).size > 1 && row.number(car) === row.best(...numbers)
}

const carRoute = (car) => ({ name: 'car-listing-detail', params: { id: car.id } })

function handleRemove(car) {
  comparedIds.value = comparedIds.value.filter((id) => id !== car.id)
  const left = cars.value.filter(({ id }) => id !== car.id).map(({ id }) => id)
  router.replace({ query: left.length ? { ids: left.join(',') } : {} })
}

// Someone may have opened a friend's comparison: keep those cars ticked while they look for more.
function handleAdd() {
  comparedIds.value = cars.value.map((car) => car.id)
  router.push({ name: 'car-listings' })
}
</script>

<template>
  <section>
    <RouterLink :to="{ name: 'car-listings' }" class="back-link"
      ><ArrowLeft :size="16" /> {{ t('All cars') }}</RouterLink
    >
    <div class="page-header">
      <h1>{{ t('Compare cars') }}</h1>
      <BaseButton
        v-if="cars.length && cars.length < MAX_COMPARED_CARS"
        variant="ghost"
        @click="handleAdd"
      >
        {{ t('Add another car') }}
      </BaseButton>
    </div>

    <LoadingSkeleton v-if="loading" />
    <EmptyState v-else-if="error" tone="error" :icon="TriangleAlert">
      {{ t('Could not load these cars. Please try again later.') }}
    </EmptyState>
    <template v-else>
      <p v-if="goneCount" class="notice compare__gone">
        {{
          t(
            goneCount === 1
              ? '{count} car is no longer for sale and left out.'
              : '{count} cars are no longer for sale and left out.',
            { count: goneCount },
          )
        }}
      </p>
      <EmptyState v-if="!cars.length" :icon="Scale" :title="t('No cars to compare yet')">
        {{ t('Tick “Compare” on two or more cars to see them side by side.') }}
        <template #actions>
          <BaseButton :to="{ name: 'car-listings' }">{{ t('Browse cars') }}</BaseButton>
        </template>
      </EmptyState>

      <template v-else>
        <div
          class="compare__scroll"
          tabindex="0"
          role="region"
          :aria-label="t('Cars side by side')"
        >
          <table class="compare">
            <thead>
              <tr>
                <td></td>
                <th v-for="car in cars" :key="car.id" scope="col">
                  <RouterLink :to="carRoute(car)" class="card-photo compare__photo" tabindex="-1">
                    <img
                      v-if="car.photoPaths.length"
                      :src="getPhotoUrl(PHOTO_BUCKETS.cars, car.photoPaths[0])"
                      alt=""
                    />
                    <CarListingCover v-else :car="car" />
                  </RouterLink>
                  <RouterLink :to="carRoute(car)">{{ keepHyphens(car.title) }}</RouterLink>
                  <button
                    type="button"
                    class="compare__remove"
                    :aria-label="t('Remove {title}', { title: car.title })"
                    @click="handleRemove(car)"
                  >
                    <X :size="14" /> {{ t('Remove') }}
                  </button>
                </th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in ROWS" :key="row.label">
                <th scope="row">{{ row.label }}</th>
                <td v-for="car in cars" :key="car.id">
                  {{ row.text(car) }}
                  <small v-if="isBest(row, car)" class="compare__best">{{ row.bestLabel }}</small>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <section class="compare__loan">
          <h2>{{ t('Change the loan') }}</h2>
          <form @submit.prevent><LoanTermsFields /></form>
          <p class="form-hint">
            {{ t('An estimate, not an offer.') }}
            <RouterLink :to="{ name: 'car-buying-guide' }">{{
              t('See the car buying guide')
            }}</RouterLink>
          </p>
        </section>
      </template>
    </template>
  </section>
</template>

<style scoped>
.compare__gone {
  margin-bottom: var(--space-4);
}

.compare__scroll {
  overflow-x: auto;
}

.compare {
  border-collapse: collapse;
  table-layout: fixed;
  width: 100%;
  min-width: calc(88px + v-bind('cars.length') * 134px);
}

.compare :is(th, td) {
  padding: var(--space-3) var(--space-3) var(--space-3) 0;
  border-bottom: 1px solid var(--color-border);
  text-align: left;
  vertical-align: top;
  overflow-wrap: anywhere;
  font-variant-numeric: tabular-nums;
}

/* the names of the rows stay in view while the cars scroll sideways on a phone */
.compare tr > :first-child {
  position: sticky;
  z-index: 2;
  left: 0;
  width: clamp(88px, 14vw, 170px);
  background: var(--color-bg);
  color: var(--color-text-muted);
  font-size: 14px;
  font-weight: 400;
}

.compare thead a {
  color: inherit;
  font-weight: 600;
  text-decoration: none;
}

.compare thead a:hover {
  text-decoration: underline;
}

.compare__photo {
  margin-bottom: var(--space-2);
}

.compare__remove {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: var(--space-2) 0;
  border: 0;
  background: none;
  color: var(--color-text-muted);
  font: inherit;
  font-size: 13px;
  font-weight: 400;
  cursor: pointer;
}

.compare__remove:hover {
  color: var(--color-text);
}

.compare__best {
  display: block;
  color: var(--color-success);
  font-weight: 600;
}

.compare__loan {
  max-width: 640px;
  margin-top: var(--space-8);
}

.compare__loan .form-hint {
  margin-top: var(--space-3);
}
</style>
