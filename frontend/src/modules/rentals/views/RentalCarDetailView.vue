<script setup>
import { computed, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { ArrowLeft, LogIn, MapPin, SearchX, TriangleAlert } from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import EmptyState from '@/shared/components/EmptyState.vue'
import LoadingSkeleton from '@/shared/components/LoadingSkeleton.vue'
import PhotoGallery from '@/shared/components/PhotoGallery.vue'
import SpecSheet from '@/shared/components/SpecSheet.vue'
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
import { transmissionLabel } from '@/shared/constants/carOptions'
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

const facts = computed(() => [
  { label: 'Brand / model', value: `${car.value.brand} ${car.value.model}` },
  { label: 'Chassis', value: car.value.chassis },
  { label: 'Year', value: String(car.value.year) },
  { label: 'Transmission', value: transmissionLabel(car.value.transmission) },
  { label: 'Seats', value: String(car.value.seats) },
  {
    label: 'Shortest rental',
    value: car.value.minDays === 1 ? '1 day' : `${car.value.minDays} days`,
  },
  {
    label: 'Kilometres',
    value: car.value.dailyKmLimit ? `${car.value.dailyKmLimit} km per day` : 'Unlimited',
  },
  { label: 'Deposit', value: car.value.deposit ? formatPrice(car.value.deposit) : 'None' },
])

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

    <template v-else>
      <p v-if="!car.isAvailable" class="notice rental-car__notice">
        This car is paused, so nobody can book it. Open it again from My rentals.
      </p>

      <div class="listing-layout open-sections">
        <PhotoGallery
          class="listing-layout__gallery"
          :bucket="PHOTO_BUCKETS.cars"
          :photo-paths="car.photoPaths"
          :title="car.title"
        >
          <template #empty><CarListingCover :car="car" /></template>
        </PhotoGallery>

        <aside class="listing-layout__aside rental-car__aside">
          <section class="surface-card panel price-card">
            <h1 class="name-title">{{ car.title }}</h1>
            <div class="price price--large">
              {{ formatPrice(car.dailyRate) }}<span class="rental-car__per"> / day</span>
            </div>
            <p class="price-card__meta">
              <RatingSummary :rating="car.rating ?? 0" :count="car.reviewCount" />
              <span><MapPin :size="14" /> {{ car.pickupArea }}, {{ car.state }}</span>
            </p>
          </section>

          <!-- When it is already taken -->
          <section v-if="bookedTimes.length" class="surface-card panel">
            <h2>Already booked</h2>
            <ul class="rental-car__booked">
              <li v-for="booked in bookedTimes" :key="booked.pickupAt">
                {{ formatDayAndTime(booked.pickupAt) }} – {{ formatDayAndTime(booked.returnAt) }}
              </li>
            </ul>
          </section>

          <section v-if="isMine" class="surface-card panel">
            <h2>This is your car</h2>
            <p>Requests and offers for it appear in My rentals, and you get a notification.</p>
            <div class="button-row">
              <BaseButton :to="{ name: 'my-rentals' }">Open My rentals</BaseButton>
              <BaseButton :to="{ name: 'edit-rental-car', params: { id: car.id } }" variant="ghost">
                Edit listing
              </BaseButton>
            </div>
          </section>

          <section v-else-if="!isLoggedIn" class="surface-card panel">
            <h2>Book this car</h2>
            <p>Log in to choose your dates and send a request or an offer.</p>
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
        </aside>

        <SpecSheet class="listing-layout__facts" :items="facts" />

        <section v-if="car.description" class="surface-card panel listing-layout__description">
          <h2>About this car</h2>
          <p class="seller-text">{{ car.description }}</p>
        </section>

        <ReviewsPanel
          class="listing-layout__reviews"
          kind="rental"
          :reviews="reviews"
          empty-text="Rent this car and be the first to review it after your trip."
        />
      </div>
    </template>
  </section>
</template>

<style scoped>
.rental-car__notice {
  margin-bottom: var(--space-4);
}

.rental-car__per {
  font-family: var(--font-body);
  font-size: 15px;
  color: var(--color-text-muted);
}

/* the booking form is taller than most screens, so this column scrolls with the page */
.rental-car__aside {
  position: static;
}

.rental-car__booked {
  display: grid;
  gap: 6px;
  margin: 0;
  padding: 0;
  list-style: none;
  color: var(--color-text-muted);
}
</style>
