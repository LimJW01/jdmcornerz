<script setup>
import { computed } from 'vue'
import { MessageCircle, Phone } from 'lucide-vue-next'
import StatusBadge from '@/shared/components/StatusBadge.vue'
import WorkshopBookingActions from '@/modules/workshops/components/WorkshopBookingActions.vue'
import { useAuth } from '@/modules/account/composables/useAuth'
import { useRowAction } from '@/shared/composables/useRowAction'
import { BOOKING_STATUS } from '@/modules/workshops/constants/bookings'
import { formatDate, formatPrice, formatTimeOfDay } from '@/shared/utils/format'
import { toTelLink, toWhatsAppLink } from '@/shared/utils/phone'
import { t } from '@/shared/composables/useLanguage'
import {
  completeBooking,
  confirmBooking,
  declineBooking,
  proposeNewTime,
} from '@backend/workshops/bookingService'

// One booking as the workshop sees it: the car first, then whose it is and what it needs. With
// `can-answer` (the manager) it has the buttons to answer it, and announces "updated" with the new
// version of the booking after each change.
const props = defineProps({
  booking: { type: Object, required: true },
  canAnswer: { type: Boolean, default: false },
  showDate: { type: Boolean, default: false }, // where the list does not already say when
})

const emit = defineEmits(['updated'])

const { user } = useAuth()
const { busyId, run } = useRowAction((updated) => emit('updated', updated))

const when = computed(
  () =>
    `${formatDate(props.booking.preferredDate)}, ${formatTimeOfDay(props.booking.preferredTime)}`,
)

const whatsAppLink = computed(() => {
  const { contactPhone, customerName, carName } = props.booking
  return toWhatsAppLink(
    contactPhone,
    t('Hi {name}, this is about your {car} booking on {time}.', {
      name: customerName,
      car: carName,
      time: when.value,
    }),
  )
})
</script>

<template>
  <article class="workshop-job">
    <p v-if="showDate" class="workshop-job__when">{{ when }}</p>
    <header class="workshop-job__head">
      <div class="workshop-job__names">
        <h3>{{ booking.carName }}</h3>
        <p>{{ booking.customerName }}</p>
      </div>
      <div class="workshop-job__contact">
        <a
          :href="toTelLink(booking.contactPhone)"
          :aria-label="
            t('Call {name}, {phone}', { name: booking.customerName, phone: booking.contactPhone })
          "
          :title="booking.contactPhone"
        >
          <Phone :size="17" />
        </a>
        <a
          :href="whatsAppLink"
          target="_blank"
          rel="noopener noreferrer"
          :aria-label="`WhatsApp ${booking.customerName}`"
          title="WhatsApp"
        >
          <MessageCircle :size="17" />
        </a>
      </div>
    </header>

    <p class="workshop-job__problem">{{ booking.problem }}</p>
    <p v-if="booking.quotedPrice" class="workshop-job__note">
      <span>{{ t('Your quote') }}</span> {{ formatPrice(booking.quotedPrice) }}
    </p>
    <p v-if="booking.status === 'rescheduled'" class="workshop-job__note">
      <span>{{ t('New time suggested') }}</span>
      {{ formatDate(booking.proposedDate) }}, {{ formatTimeOfDay(booking.proposedTime) }}
    </p>
    <p v-if="booking.workshopNote" class="workshop-job__note">
      <span>{{ t('Note to the customer') }}</span> {{ booking.workshopNote }}
    </p>

    <StatusBadge
      v-if="['completed', 'declined', 'cancelled'].includes(booking.status)"
      v-bind="BOOKING_STATUS[booking.status]"
    />
    <WorkshopBookingActions
      v-else-if="canAnswer && booking.status !== 'rescheduled'"
      :booking="booking"
      :busy="busyId !== null"
      @confirm="
        (note) => run(booking, () => confirmBooking(booking.id, note), t('Booking confirmed'))
      "
      @decline="
        (note) =>
          run(booking, () => declineBooking(booking.id, note), t('The customer has been told'))
      "
      @propose="
        (proposal) =>
          run(
            booking,
            () => proposeNewTime(booking.id, proposal),
            t('New time sent to the customer'),
          )
      "
      @complete="
        (report) =>
          run(
            booking,
            () => completeBooking(booking.id, user.id, report),
            t('Marked as completed. The customer has been told'),
          )
      "
    />
  </article>
</template>

<style scoped>
.workshop-job {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 10px;
}

.workshop-job p {
  margin: 0;
  overflow-wrap: anywhere;
}

.workshop-job__when {
  font-weight: 600;
}

.workshop-job__head {
  display: flex;
  justify-content: space-between;
  gap: var(--space-3);
}

.workshop-job__names {
  min-width: 0;
}

.workshop-job h3 {
  margin: 0;
  font-size: 19px;
  overflow-wrap: anywhere;
}

.workshop-job__names p {
  color: var(--color-text-muted);
}

.workshop-job__contact {
  display: flex;
  gap: 6px;
}

/* big enough to tap with a thumb */
.workshop-job__contact a {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
}

.workshop-job__contact a:hover {
  border-color: var(--color-text);
}

.workshop-job__problem {
  max-width: 64ch;
}

.workshop-job .workshop-job__note {
  padding: 8px 12px;
  border-radius: var(--radius-md);
  background: var(--color-surface-alt);
  font-size: 14px;
}

.workshop-job__note span {
  display: block;
  color: var(--color-text-muted);
  font-size: 13px;
}
</style>
