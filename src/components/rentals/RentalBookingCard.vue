<script setup>
import { RouterLink } from 'vue-router'
import { ArrowRight, BadgePercent, MessageSquare, Phone } from 'lucide-vue-next'
import BaseCard from '@/components/common/BaseCard.vue'
import StatusBadge from '@/components/common/StatusBadge.vue'
import { RENTAL_BOOKING_STATUS } from '@/constants/rentals'
import { formatDayAndTime, formatPrice } from '@/utils/format'

// One rental request. The page decides which buttons to show by filling the "actions" slot.
//   audience="owner":  the title is the renter's name, with their phone number
//   audience="renter": the title is the car
defineProps({
  booking: { type: Object, required: true },
  audience: {
    type: String,
    required: true,
    validator: (v) => ['owner', 'renter'].includes(v),
  },
})

const STATUS = RENTAL_BOOKING_STATUS
const carRoute = (booking) => ({ name: 'rental-car-detail', params: { id: booking.rentalCarId } })
const hasOffer = (booking) => booking.offerTotal !== null
const discount = (booking) =>
  Math.round(((booking.listedTotal - booking.offerTotal) / booking.listedTotal) * 100)
</script>

<template>
  <BaseCard>
    <header class="title-row">
      <h3 v-if="audience === 'owner'" class="card-title">{{ booking.renterName }}</h3>
      <h3 v-else class="card-title">
        <RouterLink v-if="booking.car" :to="carRoute(booking)">{{ booking.car.title }}</RouterLink>
        <template v-else>A car that is no longer listed</template>
      </h3>
      <StatusBadge v-bind="STATUS[booking.status]" />
    </header>

    <p v-if="audience === 'owner'" class="card-meta">
      <span><Phone :size="14" /> {{ booking.contactPhone }}</span>
      <RouterLink :to="carRoute(booking)">{{ booking.car.title }}</RouterLink>
    </p>
    <p v-else-if="booking.car" class="card-meta">
      Owner: {{ booking.car.ownerName }} · {{ booking.car.pickupArea }}, {{ booking.car.state }}
    </p>

    <div class="rental-booking-card__trip">
      <span>
        <small>Pick-up</small>
        <strong>{{ formatDayAndTime(booking.pickupAt) }}</strong>
      </span>
      <ArrowRight :size="16" />
      <span>
        <small>Return</small>
        <strong>{{ formatDayAndTime(booking.returnAt) }}</strong>
      </span>
      <span class="rental-booking-card__days">
        {{ booking.days }} {{ booking.days === 1 ? 'day' : 'days' }}
      </span>
    </div>

    <div class="rental-booking-card__price">
      <template v-if="booking.agreedTotal !== null">
        <span>Agreed price</span>
        <strong>{{ formatPrice(booking.agreedTotal) }}</strong>
      </template>
      <template v-else-if="hasOffer(booking)">
        <span class="rental-booking-card__offer">
          <BadgePercent :size="15" /> Offer, {{ discount(booking) }}% below listed
        </span>
        <span>
          <s>{{ formatPrice(booking.listedTotal) }}</s>
          <strong>{{ formatPrice(booking.offerTotal) }}</strong>
        </span>
      </template>
      <template v-else>
        <span>Listed price</span>
        <strong>{{ formatPrice(booking.listedTotal) }}</strong>
      </template>
    </div>

    <p v-if="booking.renterNote" class="booking-note">
      <MessageSquare :size="15" />
      {{ audience === 'owner' ? 'Message' : 'Your message' }}: {{ booking.renterNote }}
    </p>
    <p v-if="booking.ownerNote" class="booking-note">
      <MessageSquare :size="15" />
      {{ audience === 'owner' ? 'Your reply' : 'Owner' }}: {{ booking.ownerNote }}
    </p>

    <template v-if="$slots.actions" #footer>
      <slot name="actions" />
    </template>
  </BaseCard>
</template>

<style scoped>
.rental-booking-card__trip {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2) var(--space-3);
  margin: var(--space-2) 0;
  padding: 10px 12px;
  border-radius: var(--radius-md);
  background: var(--color-surface-alt);
}

.rental-booking-card__trip > svg {
  color: var(--color-text-muted);
}

.rental-booking-card__trip span {
  display: grid;
  gap: 1px;
}

.rental-booking-card__trip small {
  font-size: 12px;
  color: var(--color-text-muted);
}

.rental-booking-card__trip strong {
  font-size: 14px;
}

.rental-booking-card__days {
  margin-left: auto;
  padding: 2px 10px;
  border-radius: var(--radius-pill);
  background: var(--color-blue-soft);
  color: var(--color-blue);
  font-size: 13px;
  font-weight: 700;
}

.rental-booking-card__price {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  font-size: 14px;
  color: var(--color-text-muted);
}

.rental-booking-card__price strong {
  margin-left: 6px;
  font-family: var(--font-heading);
  font-size: 18px;
  color: var(--color-text);
}

.rental-booking-card__offer {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: var(--color-purple);
  font-weight: 700;
}
</style>
