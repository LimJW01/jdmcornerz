<script setup>
import { ref } from 'vue'
import { Check, CheckCheck, X } from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'

// The buttons a vendor (or an admin answering for one) sees on an appointment. It does not talk to
// the database itself: it announces "confirm", "decline" or "complete", and the page saves.
defineProps({
  appointment: { type: Object, required: true },
  busy: { type: Boolean, default: false },
})

const emit = defineEmits(['confirm', 'decline', 'complete'])

const note = ref('')
</script>

<template>
  <div v-if="appointment.status === 'pending'" class="service-appointment-actions">
    <label>
      Message to the customer (optional)
      <input
        v-model="note"
        type="text"
        maxlength="500"
        placeholder="e.g. Please bring your IC and the car grant"
      />
    </label>
    <div class="button-row">
      <BaseButton :disabled="busy" @click="emit('confirm', note.trim())">
        <Check :size="16" /> Confirm
      </BaseButton>
      <BaseButton variant="ghost" :disabled="busy" @click="emit('decline', note.trim())">
        <X :size="16" /> Decline
      </BaseButton>
    </div>
  </div>
  <BaseButton
    v-else-if="appointment.status === 'confirmed'"
    :disabled="busy"
    @click="emit('complete')"
  >
    <CheckCheck :size="16" /> Mark as done
  </BaseButton>
</template>

<style scoped>
.service-appointment-actions {
  display: grid;
  gap: var(--space-3);
  width: 100%;
}
</style>
