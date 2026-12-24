<script setup>
import { computed, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import {
  ArrowLeft,
  CalendarX,
  Gauge,
  KeyRound,
  LogIn,
  SearchX,
  TriangleAlert,
} from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import EmptyState from '@/shared/components/EmptyState.vue'
import LoadingSkeleton from '@/shared/components/LoadingSkeleton.vue'
import PhotoGallery from '@/shared/components/PhotoGallery.vue'
import SellerContact from '@/modules/reviews/components/SellerContact.vue'
import CarListingCover from '@/modules/cars/components/CarListingCover.vue'
import RentalBookingForm from '@/modules/rentals/components/RentalBookingForm.vue'
import ReportForm from '@/modules/reports/components/ReportForm.vue'
import RatingSummary from '@/modules/reviews/components/RatingSummary.vue'
import ReviewsPanel from '@/modules/reviews/components/ReviewsPanel.vue'
import { useAsyncData } from '@/shared/composables/useAsyncData'
import { useAuth } from '@/modules/account/composables/useAuth'
import { usePageTitle } from '@/shared/composables/usePageTitle'
import { showToast } from '@/shared/composables/useToast'
import { transmissionLabel } from '@/modules/cars/constants/cars'
import { PHOTO_BUCKETS } from '@backend/shared/storageBuckets'
import { reportError } from '@backend/shared/errorReportService'
import { refusalMessage } from '@backend/shared/refusals'
import { createRentalBooking } from '@backend/rentals/rentalBookingService'
import { fetchReviews } from '@backend/reviews/reviewService'
import { fetchRentalCarBookedTimes, fetchRentalCarById } from '@backend/rentals/rentalCarService'
import { formatDayAndTime, formatPrice } from '@/shared/utils/format'
import { listedByRentalCar } from '@/modules/reviews/utils/listedBy'

// One car for rent: photos, details and rules, renters' reviews, when it is already booked, and
// the booking panel (dates, times, price and an optional offer). The owner sees edit links instead.

const route = useRoute()
const router = useRouter()
const { user, isLoggedIn } = useAuth()
const carId = Number(route.params.id)

const { data: car, loading, error } = useAsyncData(() => fetchRentalCarById(carId), null)
const { data: bookedTimes } = useAsyncData(() => fetchRentalCarBookedTimes(carId))
const { data: reviews } = useAsyncData(() => fetchReviews('rental', carId))
usePageTitle(() => car.value?.title)

const isMine = computed(() => !!car.value && car.value.userId === user.value?.id)

const busy = ref(false)
const errorMessage = ref('')

async function handleBooking(request) {
  errorMessage.value = ''
  busy.value = true
  try {
    await createRentalBooking({ rentalCarId: carId, ...request })
    showToast(request.offerTotal ? 'Offer sent to the owner' : 'Booking request sent to the owner')
    router.push({ name: 'my-rentals', query: { tab: 'trips' } })
  } catch (err) {
    // An expected "no" (e.g. already booked) is shown to the visitor, not a problem to log.
    const refusal = refusalMessage(err)
    if (!refusal) reportError(err, 'RentalCarDetailView: handleBooking')
    errorMessage.value =
      refusal || 'Could not send your request. Please check the details and try again.'
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <section>
    <RouterLink :to="{ name: 'rental-cars' }" class="back-link">
      <ArrowLeft :size="16" /> All rental cars
    </RouterLink>

    <LoadingSkeleton v-if="loading" layout="page" />
    <EmptyState v-else-if="error" tone="error" :icon="TriangleAlert">
      Could not load this car. Please try again later.
    </EmptyState>
    <EmptyState
      v-else-if="!car"
      :icon="SearchX"
      title-tag="h1"
      title="This car is not available for rent"
    >
      The owner may have paused or removed it.
      <template #actions>
        <BaseButton :to="{ name: 'rental-cars' }">See all rental cars</BaseButton>
      </template>
    </EmptyState>

    <div v-else class="detail-layout">
      <p v-if="!car.isAvailable" class="notice detail-layout__full">
        This car is paused, so nobody can book it. Open it again from My rentals.
      </p>

      <div class="detail-stack">
        <PhotoGallery :bucket="PHOTO_BUCKETS.cars" :photo-paths="car.photoPaths" :title="car.title">
          <template #empty><CarListingCover :car="car" /></template>
        </PhotoGallery>

        <section class="surface-card panel">
          <div class="price price--large">
            {{ formatPrice(car.dailyRate) }}<span class="rental-car__per"> / day</span>
          </div>
          <h1>{{ car.title }}</h1>
          <p class="rental-car__rating">
            <RatingSummary :rating="car.rating ?? 0" :count="car.reviewCount" />
          </p>
          <dl class="spec-list">
            <dt>Brand / model</dt>
            <dd>{{ car.brand }} {{ car.model }}</dd>
            <template v-if="car.chassis">
              <dt>Chassis</dt>
              <dd>{{ car.chassis }}</dd>
            </template>
            <dt>Year</dt>
            <dd>{{ car.year }}</dd>
            <dt>Transmission</dt>
            <dd>{{ transmissionLabel(car.transmission) }}</dd>
            <dt>Seats</dt>
            <dd>{{ car.seats }}</dd>
            <dt>Pick-up</dt>
            <dd>{{ car.pickupArea }}, {{ car.state }}</dd>
          </dl>

          <!-- The rules at a glance -->
          <ul class="rental-car__rules">
            <li>
              <KeyRound :size="16" />
              <span>
                <strong>{{ car.minDays === 1 ? '1 day' : `${car.minDays} days` }}</strong>
                <small>shortest rental</small>
              </span>
            </li>
            <li>
              <Gauge :size="16" />
              <span>
                <strong>{{ car.dailyKmLimit ? `${car.dailyKmLimit} km` : 'Unlimited' }}</strong>
                <small>{{ car.dailyKmLimit ? 'per day' : 'kilometres' }}</small>
              </span>
            </li>
            <li>
              <span class="rental-car__rm">RM</span>
              <span>
                <strong>{{ car.deposit ? formatPrice(car.deposit) : 'None' }}</strong>
                <small>deposit</small>
              </span>
            </li>
          </ul>
        </section>

        <section v-if="car.description" class="surface-card panel">
          <h2>About this car</h2>
          <p class="seller-text">{{ car.description }}</p>
        </section>

        <ReviewsPanel
          kind="rental"
          :reviews="reviews"
          empty-text="Rent this car and be the first to review it after your trip."
        />
      </div>

      <div class="detail-stack">
        <!-- When it is already taken -->
        <section v-if="bookedTimes.length" class="surface-card panel rental-car__booked">
          <h2><CalendarX :size="17" /> Already booked</h2>
          <ul>
            <li v-for="booked in bookedTimes" :key="booked.pickupAt">
              {{ formatDayAndTime(booked.pickupAt) }} – {{ formatDayAndTime(booked.returnAt) }}
            </li>
          </ul>
        </section>

        <template v-if="isMine">
          <section class="surface-card panel">
            <h2>This is your car</h2>
            <p class="form-hint">
              Requests and offers for it appear in My rentals, and you get a notification.
            </p>
            <div class="button-row">
              <BaseButton :to="{ name: 'my-rentals' }">Open My rentals</BaseButton>
              <BaseButton :to="{ name: 'edit-rental-car', params: { id: car.id } }" variant="ghost">
                Edit listing
              </BaseButton>
            </div>
          </section>
        </template>

        <section v-else-if="!isLoggedIn" class="surface-card panel">
          <h2>Book this car</h2>
          <p class="form-hint">Log in to choose your dates and send a request or an offer.</p>
          <BaseButton :to="{ name: 'login', query: { redirect: route.fullPath } }">
            <LogIn :size="16" /> Log in to book
          </BaseButton>
        </section>

        <RentalBookingForm
          v-else-if="car.isAvailable"
          :car="car"
          :booked-times="bookedTimes"
          :busy="busy"
          :error-message="errorMessage"
          @submit="handleBooking"
        />

        <SellerContact
          :lister="listedByRentalCar(car)"
          :phone="car.contactPhone"
          :item-title="car.title"
          heading="Owner"
          safety-tip="At pick-up, photograph the car all round and agree on any existing damage."
        />
        <ReportForm v-if="!isMine" kind="rental" :item-id="car.id" />
      </div>
    </div>
  </section>
</template>

<style scoped>
.rental-car__rating {
  margin: calc(var(--space-2) * -1) 0 var(--space-3);
  font-size: 14px;
  color: var(--color-text-muted);
}

.rental-car__per {
  font-size: 15px;
  font-weight: 600;
  color: var(--color-text-muted);
}

.rental-car__rules {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.rental-car__rules li {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px;
  border-radius: var(--radius-md);
  background: var(--color-surface-alt);
}

.rental-car__rules li > svg,
.rental-car__rm {
  flex-shrink: 0;
  color: var(--color-accent);
  font-size: 12px;
  font-weight: 800;
}

.rental-car__rules span:last-child {
  display: grid;
  min-width: 0;
}

.rental-car__rules strong {
  font-size: 14px;
}

.rental-car__rules small {
  font-size: 12px;
  color: var(--color-text-muted);
}

.rental-car__booked h2 {
  display: flex;
  align-items: center;
  gap: 8px;
}

.rental-car__booked h2 svg {
  color: var(--color-accent);
}

.rental-car__booked ul {
  display: grid;
  gap: 6px;
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: 14px;
}

.rental-car__booked li {
  padding: 8px 10px;
  border-radius: var(--radius-sm);
  background: var(--color-accent-soft);
  color: var(--color-accent);
  font-weight: 600;
}

@media (max-width: 560px) {
  .rental-car__rules {
    grid-template-columns: 1fr;
  }
}
</style>
