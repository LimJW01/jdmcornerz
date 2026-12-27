<script setup>
import { computed } from 'vue'
import AppointmentCard from '@/shared/components/AppointmentCard.vue'
import {
  SERVICE_APPOINTMENT_STATUS,
  paymentLabel,
  serviceCategory,
} from '@/modules/carServices/constants/carServices'
import { formatDayAndTime, formatPrice, formatTime } from '@/shared/utils/format'
import { toMapsLink } from '@/shared/utils/links'
import { t } from '@/shared/composables/useLanguage'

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
const STOPPED = {
  get declined() {
    return t('The vendor could not take this appointment')
  },
  get cancelled() {
    return t('Cancelled')
  },
}

const category = computed(() => serviceCategory(props.appointment.vendor?.category))
const isCustomer = computed(() => props.audience === 'customer')

const time = computed(() => formatTime(props.appointment.appointmentAt))

const subtitle = computed(() => {
  const vendor = props.appointment.vendor
  return isCustomer.value && vendor
    ? `${category.value.label} · ${vendor.area}, ${t(vendor.state)}`
    : category.value.label
})

// The start of a WhatsApp chat about this appointment.
const message = computed(() => {
  const { appointmentAt, customerName, plateNumber } = props.appointment
  const about = t('{service} for {plateNumber}, {dayAndTime}', {
    service: category.value.label,
    plateNumber,
    dayAndTime: formatDayAndTime(appointmentAt),
  })
  return isCustomer.value
    ? t('Hi, this is about {about}.', { about })
    : t('Hi {customerName}, this is about {about}.', { customerName, about })
})
</script>

<template>
  <AppointmentCard
    :date="appointment.appointmentAt"
    :time="time"
    :title="isCustomer ? (appointment.vendor?.name ?? t('Car service')) : appointment.customerName"
    :subtitle="subtitle"
    :icon="category.icon"
    :phone="isCustomer ? (appointment.vendor?.contactPhone ?? '') : appointment.contactPhone"
    :message="message"
    :status="SERVICE_APPOINTMENT_STATUS[appointment.status]"
    :step="STEP_OF[appointment.status] ?? 0"
    :stopped="STOPPED[appointment.status] ?? ''"
  >
    <div class="appointment-row">
      <span>{{ t('Car') }}</span>
      <strong>
        {{ appointment.carName }}
        <span class="service-appointment-card__plate">{{ appointment.plateNumber }}</span>
      </strong>
    </div>
    <div v-if="appointment.location" class="appointment-row">
      <span>{{ t('Where') }}</span>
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
      <span>{{ t('Payment') }}</span>
      <strong v-if="appointment.paymentMethod === 'insurance_claim'">
        {{ paymentLabel(appointment.paymentMethod) }} ({{ appointment.insurer }})
      </strong>
      <strong v-else>
        <template v-if="appointment.quotedPrice">
          {{ t('from {price}', { price: formatPrice(appointment.quotedPrice) }) }},
        </template>
        {{ paymentLabel(appointment.paymentMethod) }}
      </strong>
    </div>

    <template #notes>
      <p v-if="appointment.note" class="appointment-note">
        <strong>{{ isCustomer ? t('Your note') : t('From the customer') }}</strong>
        {{ appointment.note }}
      </p>
      <p v-if="appointment.vendorNote" class="appointment-note">
        <strong>{{ isCustomer ? t('From the vendor') : t('Your reply') }}</strong>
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
