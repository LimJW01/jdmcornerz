<script setup>
import ServiceAppointmentActions from '@/modules/carServices/components/ServiceAppointmentActions.vue'
import ServiceAppointmentCard from '@/modules/carServices/components/ServiceAppointmentCard.vue'
import { useRowAction } from '@/shared/composables/useRowAction'
import {
  completeServiceAppointment,
  confirmServiceAppointment,
  declineServiceAppointment,
} from '@backend/carServices/serviceAppointmentService'
import { t } from '@/shared/composables/useLanguage'

// Appointments a vendor (or an admin answering for one) can confirm, decline or mark as done.
// After each change it announces "updated" with the new version of the appointment.
defineProps({
  appointments: { type: Array, required: true },
})

const emit = defineEmits(['updated'])

const { busyId, run } = useRowAction((updated) => emit('updated', updated))
</script>

<template>
  <div class="card-grid">
    <ServiceAppointmentCard
      v-for="appointment in appointments"
      :key="appointment.id"
      :appointment="appointment"
      audience="vendor"
    >
      <template v-if="['pending', 'confirmed'].includes(appointment.status)" #actions>
        <ServiceAppointmentActions
          :appointment="appointment"
          :busy="busyId === appointment.id"
          @confirm="
            (note) =>
              run(
                appointment,
                () => confirmServiceAppointment(appointment.id, note),
                t('Appointment confirmed'),
              )
          "
          @decline="
            (note) =>
              run(
                appointment,
                () => declineServiceAppointment(appointment.id, note),
                t('The customer has been told'),
              )
          "
          @complete="
            run(appointment, () => completeServiceAppointment(appointment.id), t('Marked as done'))
          "
        />
      </template>
    </ServiceAppointmentCard>
  </div>
</template>
