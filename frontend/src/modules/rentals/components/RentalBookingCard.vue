<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { MapPin } from 'lucide-vue-next'
import AppointmentCard from '@/shared/components/AppointmentCard.vue'
import { RENTAL_BOOKING_STATUS } from '@/modules/rentals/constants/rentals'
import { formatDayAndTime, formatPrice } from '@/shared/utils/format'

// One rental request. The page decides which buttons to show by filling the "actions" slot.
//   audience="owner":  the title is the renter's name, with their phone number
//   audience="renter": the title is the car, with the owner's phone number
const props = defineProps({
  booking: { type: Object, required: true },
  audience: {
    type: String,
    required: true,
    validator: (v) => ['owner', 'renter'].includes(v),
  },
})

const STOPPED = { rejected: 'Declined by the owner', cancelled: 'Cancelled' }

const isOwner = computed(() => props.audience === 'owner')
const carRoute = computed(() => ({
  name: 'rental-car-detail',
  params: { id: props.booking.rentalCarId },
}))

// Requested > Accepted > Returned (once the return time has passed).
const step = computed(() => {
  if (props.booking.status !== 'accepted') return 0
  return props.booking.returnAt < new Date().toISOString() ? 2 : 1
})

const pickupTime = computed(() =>
  new Date(props.booking.pickupAt).toLocaleTimeString('en-MY', {
    hour: 'numeric',
    minute: '2-digit',
  }),
)

// The start of a WhatsApp chat about this rental.
const message = computed(() => {
  const { car, pickupAt, renterName } = props.booking
  const about = `the ${car?.title} rental, pick-up ${formatDayAndTime(pickupAt)}`
  return isOwner.value ? `Hi ${renterName}, this is about ${about}.` : `Hi, this is about ${about}.`
})

const hasOffer = computed(() => props.booking.offerTotal !== null)
const discount = computed(() =>
  Math.round(
    ((props.booking.listedTotal - props.booking.offerTotal) / props.booking.listedTotal) * 100,
  ),
)
</script>

<template>
  <AppointmentCard
    :date="booking.pickupAt"
    :time="`${pickupTime} · ${booking.days} ${booking.days === 1 ? 'day' : 'days'}`"
    :title="isOwner ? booking.renterName : (booking.car?.title ?? 'A car that is no longer listed')"
    :subtitle="
      !isOwner && booking.car
        ? `${booking.car.ownerName} · ${booking.car.pickupArea}, ${booking.car.state}`
        : ''
    "
    :icon="MapPin"
    :phone="isOwner ? booking.contactPhone : (booking.car?.contactPhone ?? '')"
    :message="message"
    :status="RENTAL_BOOKING_STATUS[booking.status]"
    :steps="['Requested', 'Accepted', 'Returned']"
    :step="step"
    :stopped="STOPPED[booking.status] ?? ''"
  >
    <div v-if="isOwner" class="appointment-row">
      <span>Car</span>
      <strong
        ><RouterLink :to="carRoute">{{ booking.car.title }}</RouterLink></strong
      >
    </div>
    <div class="appointment-row">
      <span>Pick-up</span>
      <strong>{{ formatDayAndTime(booking.pickupAt) }}</strong>
    </div>
    <div class="appointment-row">
      <span>Return</span>
      <strong>{{ formatDayAndTime(booking.returnAt) }}</strong>
    </div>
    <div class="appointment-row">
      <span>Price</span>
      <strong v-if="booking.agreedTotal !== null">
        {{ formatPrice(booking.agreedTotal) }} agreed
      </strong>
      <strong v-else-if="hasOffer" class="rental-booking-card__offer">
        <s>{{ formatPrice(booking.listedTotal) }}</s> {{ formatPrice(booking.offerTotal) }}
        <small>offer, {{ discount }}% below</small>
      </strong>
      <strong v-else>{{ formatPrice(booking.listedTotal) }}</strong>
    </div>

    <template #notes>
      <p v-if="booking.renterNote" class="appointment-note">
        <strong>{{ isOwner ? 'From the renter' : 'Your message' }}</strong>
        {{ booking.renterNote }}
      </p>
      <p v-if="booking.ownerNote" class="appointment-note">
        <strong>{{ isOwner ? 'Your reply' : 'From the owner' }}</strong>
        {{ booking.ownerNote }}
      </p>
    </template>

    <template v-if="$slots.actions" #actions>
      <slot name="actions" />
    </template>
  </AppointmentCard>
</template>

<style scoped>
.rental-booking-card__offer s {
  margin-right: 4px;
  font-weight: 500;
  color: var(--color-text-muted);
}

.rental-booking-card__offer small {
  display: block;
  font-size: 13px;
  color: var(--color-text-muted);
}
</style>
