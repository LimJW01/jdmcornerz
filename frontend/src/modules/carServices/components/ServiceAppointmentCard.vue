<script setup>
import { computed } from 'vue'
import AppointmentCard from '@/shared/components/AppointmentCard.vue'
import {
  SERVICE_APPOINTMENT_STATUS,
  paymentLabel,
  serviceCategory,
} from '@/modules/carServices/constants/carServices'
import { formatDayAndTime, formatPrice } from '@/shared/utils/format'
import { toMapsLink } from '@/shared/utils/links'

// One car service appointment (towing, road tax, insurance, inspection, JPJ runner). The page
// decides which buttons to show by filling the "actions" slot.
//   audience="customer": the title is the vendor, with their phone number if they have one
//   audience="vendor":   the title is the customer, with their phone number
const props = defineProps({
  appointment: { type: Object, required: true },
  audience: {
    type: String,
    required: true,
    validator: (v) => ['customer', 'vendor'].includes(v),
  },
})

// Requested > Confirmed > Done; declined and cancelled appointments stop instead.
const STEP_OF = { pending: 0, confirmed: 1, completed: 2 }
const STOPPED = { declined: 'The vendor could not take this appointment', cancelled: 'Cancelled' }

const category = computed(() => serviceCategory(props.appointment.vendor?.category))
const isCustomer = computed(() => props.audience === 'customer')

const time = computed(() =>
  new Date(props.appointment.appointmentAt).toLocaleTimeString('en-MY', {
    hour: 'numeric',
    minute: '2-digit',
  }),
)

const subtitle = computed(() => {
  const vendor = props.appointment.vendor
  return isCustomer.value && vendor
    ? `${category.value.label} · ${vendor.area}, ${vendor.state}`
    : category.value.label
})

// The start of a WhatsApp chat about this appointment.
const message = computed(() => {
  const { appointmentAt, customerName, plateNumber } = props.appointment
  const about = `${category.value.label} for ${plateNumber}, ${formatDayAndTime(appointmentAt)}`
  return isCustomer.value
    ? `Hi, this is about ${about}.`
    : `Hi ${customerName}, this is about ${about}.`
})
</script>

<template>
  <AppointmentCard
    :date="appointment.appointmentAt"
    :time="time"
    :title="isCustomer ? (appointment.vendor?.name ?? 'Car service') : appointment.customerName"
    :subtitle="subtitle"
    :icon="category.icon"
    :phone="isCustomer ? (appointment.vendor?.contactPhone ?? '') : appointment.contactPhone"
    :message="message"
    :status="SERVICE_APPOINTMENT_STATUS[appointment.status]"
    :step="STEP_OF[appointment.status] ?? 0"
    :stopped="STOPPED[appointment.status] ?? ''"
  >
    <div class="appointment-row">
      <span>Car</span>
      <strong>
        {{ appointment.carName }}
        <span class="service-appointment-card__plate">{{ appointment.plateNumber }}</span>
      </strong>
    </div>
    <div v-if="appointment.location" class="appointment-row">
      <span>Where</span>
      <strong>
        <a
          :href="toMapsLink(appointment.location.replace(/^GPS /, ''))"
          target="_blank"
          rel="noopener"
        >
          {{ appointment.location }}
        </a>
      </strong>
    </div>
    <div class="appointment-row">
      <span>Payment</span>
      <strong v-if="appointment.paymentMethod === 'insurance_claim'">
        {{ paymentLabel(appointment.paymentMethod) }} ({{ appointment.insurer }})
      </strong>
      <strong v-else>
        <template v-if="appointment.quotedPrice">
          From {{ formatPrice(appointment.quotedPrice) }},
        </template>
        {{ paymentLabel(appointment.paymentMethod) }}
      </strong>
    </div>

    <template #notes>
      <p v-if="appointment.note" class="appointment-note">
        <strong>{{ isCustomer ? 'Your note' : 'From the customer' }}</strong>
        {{ appointment.note }}
      </p>
      <p v-if="appointment.vendorNote" class="appointment-note">
        <strong>{{ isCustomer ? 'From the vendor' : 'Your reply' }}</strong>
        {{ appointment.vendorNote }}
      </p>
    </template>

    <template v-if="$slots.actions" #actions>
      <slot name="actions" />
    </template>
  </AppointmentCard>
</template>

<style scoped>
/* A number plate look: black with white letters, like Malaysian plates */
.service-appointment-card__plate {
  display: inline-block;
  box-shadow: 0 0 0 1px var(--color-border);
  padding: 1px 8px;
  border-radius: var(--radius-sm);
  background: #111;
  color: #fff;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.04em;
}
</style>
