<script setup>
import { ref, watch } from 'vue'
import BaseButton from '@/shared/components/BaseButton.vue'
import BaseDatePicker from '@/shared/components/BaseDatePicker.vue'
import CancelWithMessage from '@/shared/components/CancelWithMessage.vue'
import JobReportForm from '@/modules/workshops/components/JobReportForm.vue'
import TimeSlotPicker from '@/modules/workshops/components/TimeSlotPicker.vue'
import { fetchWorkshopTakenTimes } from '@backend/workshops/bookingService'
import { reportError } from '@backend/shared/errorReportService'
import { addDays, todayIsoDate } from '@/shared/utils/dates'
import { t } from '@/shared/composables/useLanguage'

// The buttons a workshop sees on a waiting or confirmed booking. It does not talk to the database
// itself: it announces what the workshop chose ("decline" also for backing out after confirming),
// and the page does the saving. "Mark as completed" appears from the day of the booking and asks what
// was done, for the customer's Car Passport.
const props = defineProps({
  booking: { type: Object, required: true },
  busy: { type: Boolean, default: false },
})

const emit = defineEmits(['confirm', 'decline', 'propose', 'complete'])

const note = ref('')
const showProposal = ref(false)
const showReport = ref(false)
const today = todayIsoDate()
const proposedDate = ref(addDays(today, 1))
const proposedTime = ref('')
const takenTimes = ref([])

// The workshop sees which of its own slots are already taken on the day it suggests.
watch([showProposal, proposedDate], async ([shown, day]) => {
  if (!shown || !day) return
  try {
    takenTimes.value = await fetchWorkshopTakenTimes(props.booking.workshopId, day)
  } catch (err) {
    reportError(err, 'WorkshopBookingActions: fetchWorkshopTakenTimes')
  }
})

function submitProposal() {
  emit('propose', { date: proposedDate.value, time: proposedTime.value, note: note.value.trim() })
}
</script>

<template>
  <div class="actions">
    <label v-if="booking.status === 'pending' || showProposal">
      {{ t('Message to the customer (optional)') }}
      <input
        v-model="note"
        type="text"
        maxlength="500"
        :placeholder="t('e.g. Please bring the car early')"
      />
    </label>

    <BaseButton
      v-if="booking.status === 'pending'"
      :disabled="busy"
      @click="emit('confirm', note.trim())"
    >
      {{ t('Confirm') }}
    </BaseButton>
    <BaseButton
      v-else-if="booking.preferredDate <= today && !showReport"
      :disabled="busy"
      @click="((showReport = true), (showProposal = false))"
    >
      {{ t('Mark as completed') }}
    </BaseButton>
    <BaseButton
      variant="plain"
      :disabled="busy"
      :aria-expanded="showProposal"
      @click="((showProposal = !showProposal), (showReport = false))"
    >
      {{ t('Propose another time') }}
    </BaseButton>
    <BaseButton
      v-if="booking.status === 'pending'"
      variant="plain"
      :disabled="busy"
      @click="emit('decline', note.trim())"
    >
      {{ t('Decline') }}
    </BaseButton>
    <CancelWithMessage
      v-else
      :label="t('Cancel booking')"
      variant="plain"
      :busy="busy"
      @cancel="(message) => emit('decline', message)"
    />

    <JobReportForm
      v-if="showReport"
      class="actions__report"
      :busy="busy"
      @submit="(report) => emit('complete', report)"
      @cancel="showReport = false"
    />

    <form v-if="showProposal" class="actions__proposal" @submit.prevent="submitProposal">
      <BaseDatePicker v-model="proposedDate" :label="t('Proposed date')" required :min="today" />
      <TimeSlotPicker v-model="proposedTime" :date="proposedDate" :taken="takenTimes" required />
      <BaseButton type="submit" :loading="busy">{{ t('Send new time') }}</BaseButton>
    </form>
  </div>
</template>

<style scoped>
.actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-1) var(--space-3);
}

label:not(.actions__report label) {
  flex: 1 1 100%;
  display: grid;
  gap: var(--space-1);
  font-size: 13px;
  color: var(--color-text-muted);
}

.actions__report {
  flex: 1 1 100%;
}

.actions__proposal {
  flex: 1 1 100%;
  display: grid;
  gap: var(--space-3);
}
</style>
