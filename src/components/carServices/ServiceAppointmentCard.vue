<script setup>
import { computed } from 'vue'
import { CalendarClock, MapPin, MessageSquare, Phone, ShieldCheck, Wallet } from 'lucide-vue-next'
import BaseCard from '@/components/common/BaseCard.vue'
import StatusBadge from '@/components/common/StatusBadge.vue'
import { SERVICE_APPOINTMENT_STATUS, paymentLabel, serviceCategory } from '@/constants/carServices'
import { formatDayAndTime, formatPrice } from '@/utils/format'
import { toMapsLink } from '@/utils/links'

// One service appointment. The page decides which buttons to show by filling the "actions" slot.
//   audience="customer": the title is the vendor
//   audience="vendor":   the title is the customer, with their phone number
const props = defineProps({
  appointment: { type: Object, required: true },
  audience: {
    type: String,
    required: true,
    validator: (v) => ['customer', 'vendor'].includes(v),
  },
})

const category = computed(() => serviceCategory(props.appointment.vendor?.category))
</script>

<template>
  <BaseCard>
    <header class="title-row">
      <h3 class="card-title">
        {{ audience === 'customer' ? appointment.vendor?.name : appointment.customerName }}
      </h3>
      <StatusBadge v-bind="SERVICE_APPOINTMENT_STATUS[appointment.status]" />
    </header>

    <p class="card-meta">
      <span><component :is="category.icon" :size="14" /> {{ category.label }}</span>
      <span v-if="audience === 'vendor'">
        {{ appointment.vendor?.name }} · <Phone :size="14" /> {{ appointment.contactPhone }}
      </span>
      <span v-else-if="appointment.vendor">
        <MapPin :size="14" /> {{ appointment.vendor.area }}, {{ appointment.vendor.state }}
      </span>
    </p>

    <dl class="spec-list">
      <dt>When</dt>
      <dd><CalendarClock :size="14" /> {{ formatDayAndTime(appointment.appointmentAt) }}</dd>
      <dt>Car</dt>
      <dd>
        {{ appointment.carName }}
        <span class="service-appointment-card__plate">{{ appointment.plateNumber }}</span>
      </dd>
      <template v-if="appointment.location">
        <dt>Where</dt>
        <dd>
          <a
            :href="toMapsLink(appointment.location.replace(/^GPS /, ''))"
            target="_blank"
            rel="noopener"
          >
            <MapPin :size="14" /> {{ appointment.location }}
          </a>
        </dd>
      </template>
      <dt>Payment</dt>
      <dd v-if="appointment.paymentMethod === 'insurance_claim'">
        <ShieldCheck :size="14" /> {{ paymentLabel(appointment.paymentMethod) }} ({{
          appointment.insurer
        }})
      </dd>
      <dd v-else>
        <Wallet :size="14" /> From {{ formatPrice(appointment.quotedPrice) }},
        {{ paymentLabel(appointment.paymentMethod).toLowerCase() }}
      </dd>
    </dl>

    <p v-if="appointment.note" class="booking-note">
      <MessageSquare :size="15" />
      {{ audience === 'vendor' ? 'Customer' : 'Your note' }}: {{ appointment.note }}
    </p>
    <p v-if="appointment.vendorNote" class="booking-note">
      <MessageSquare :size="15" />
      {{ audience === 'vendor' ? 'Your reply' : 'Vendor' }}: {{ appointment.vendorNote }}
    </p>

    <template v-if="$slots.actions" #footer>
      <slot name="actions" />
    </template>
  </BaseCard>
</template>

<style scoped>
/* A number plate look: black with white letters, like Malaysian plates */
.service-appointment-card__plate {
  margin-left: 6px;
  padding: 1px 8px;
  border-radius: 4px;
  background: #111;
  color: #fff;
  font-family: var(--font-heading);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
}
</style>
