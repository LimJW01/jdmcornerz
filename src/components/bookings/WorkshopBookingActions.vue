<script setup>
import { ref } from 'vue'
import BaseButton from '@/components/common/BaseButton.vue'
import BaseDatePicker from '@/components/common/BaseDatePicker.vue'
import BaseSelect from '@/components/common/BaseSelect.vue'
import { TIME_SLOTS } from '@/constants/bookings'
import { todayIsoDate } from '@/utils/dates'

// The buttons a workshop sees on a booking. It does not talk to the database itself:
// it announces what the workshop chose, and the page does the saving.
defineProps({
  booking: { type: Object, required: true },
  busy: { type: Boolean, default: false },
})

const emit = defineEmits(['confirm', 'decline', 'propose', 'complete'])

const note = ref('')
const showProposal = ref(false)
const proposedDate = ref('')
const proposedSlot = ref('morning')
const today = todayIsoDate()

function submitProposal() {
  emit('propose', { date: proposedDate.value, slot: proposedSlot.value, note: note.value.trim() })
}
</script>

<template>
  <div v-if="booking.status === 'pending'" class="actions">
    <label>
      Message to the customer (optional)
      <input
        v-model="note"
        type="text"
        maxlength="500"
        placeholder="e.g. Please bring the car early"
      />
    </label>

    <BaseButton :disabled="busy" @click="emit('confirm', note.trim())">Confirm</BaseButton>
    <BaseButton variant="ghost" :disabled="busy" @click="showProposal = !showProposal">
      Propose another time
    </BaseButton>
    <BaseButton variant="ghost" :disabled="busy" @click="emit('decline', note.trim())">
      Decline
    </BaseButton>

    <form v-if="showProposal" class="actions__proposal" @submit.prevent="submitProposal">
      <BaseDatePicker v-model="proposedDate" label="Proposed date" required :min="today" />
      <BaseSelect
        v-model="proposedSlot"
        label="Proposed time of day"
        :options="TIME_SLOTS"
        :allow-empty="false"
      />
      <BaseButton type="submit" :disabled="busy">Send new time</BaseButton>
    </form>
  </div>

  <div v-else-if="booking.status === 'confirmed'" class="actions">
    <BaseButton :disabled="busy" @click="emit('complete')">Mark as completed</BaseButton>
  </div>
</template>

<style scoped>
/* These buttons sit in a card footer, which already has the right spacing. */
.actions {
  flex: 1 1 100%;
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

label {
  flex: 1 1 100%;
  display: grid;
  gap: var(--space-1);
  font-size: 13px;
  color: var(--color-text-muted);
}

.actions__proposal {
  flex: 1 1 100%;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: var(--space-2);
}
</style>
