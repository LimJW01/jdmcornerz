<script setup>
import { computed, ref } from 'vue'
import { Check, CheckCheck, X } from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import CancelWithMessage from '@/shared/components/CancelWithMessage.vue'
import { toIsoDate, todayIsoDate } from '@/shared/utils/dates'
import { t } from '@/shared/composables/useLanguage'

// The buttons a vendor (or an admin answering for one) sees on a waiting or confirmed appointment.
// It does not talk to the database itself: it announces "confirm", "decline" (also for backing out
// after confirming) or "complete" (from the day of the appointment), and the list does the saving.
const props = defineProps({
  appointment: { type: Object, required: true },
  busy: { type: Boolean, default: false },
})

const emit = defineEmits(['confirm', 'decline', 'complete'])

const note = ref('')
const dayHasCome = computed(
  () => toIsoDate(new Date(props.appointment.appointmentAt)) <= todayIsoDate(),
)
</script>

<template>
  <div v-if="appointment.status === 'pending'" class="service-appointment-actions">
    <label>
      {{ t('Message to the customer (optional)') }}
      <input
        v-model="note"
        type="text"
        maxlength="500"
        :placeholder="t('e.g. Please bring your IC and the car grant')"
      />
    </label>
    <div class="button-row">
      <BaseButton :disabled="busy" @click="emit('confirm', note.trim())">
        <Check :size="16" /> {{ t('Confirm') }}
      </BaseButton>
      <BaseButton variant="ghost" :disabled="busy" @click="emit('decline', note.trim())">
        <X :size="16" /> {{ t('Decline') }}
      </BaseButton>
    </div>
  </div>
  <template v-else>
    <BaseButton v-if="dayHasCome" :disabled="busy" @click="emit('complete')">
      <CheckCheck :size="16" /> {{ t('Mark as done') }}
    </BaseButton>
    <CancelWithMessage
      :label="t('Cancel appointment')"
      :busy="busy"
      @cancel="(message) => emit('decline', message)"
    />
  </template>
</template>

<style scoped>
.service-appointment-actions {
  display: grid;
  gap: var(--space-3);
  width: 100%;
}
</style>
