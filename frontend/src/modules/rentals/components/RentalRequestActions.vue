<script setup>
import { ref } from 'vue'
import { Check, X } from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import CancelWithMessage from '@/shared/components/CancelWithMessage.vue'
import { formatPrice } from '@/shared/utils/format'

// The buttons an owner sees on a waiting or accepted rental request. It does not talk to the
// database itself: it announces "accept" or "reject" (also for backing out after accepting) with
// the owner's message, and the page does the saving.
const props = defineProps({
  booking: { type: Object, required: true },
  busy: { type: Boolean, default: false },
})

const emit = defineEmits(['accept', 'reject'])

const note = ref('')
const acceptLabel = `Accept ${props.booking.offerTotal !== null ? 'offer' : 'booking'} · ${formatPrice(
  props.booking.offerTotal ?? props.booking.listedTotal,
)}`
</script>

<template>
  <CancelWithMessage
    v-if="booking.status === 'accepted'"
    label="Cancel rental"
    :busy="busy"
    @cancel="(message) => emit('reject', message)"
  />
  <div v-else class="rental-request-actions">
    <label>
      Message to the renter (optional)
      <input
        v-model="note"
        type="text"
        maxlength="500"
        placeholder="e.g. Pick-up at the Bangsar LRT car park"
      />
    </label>
    <div class="button-row">
      <BaseButton :disabled="busy" @click="emit('accept', note.trim())">
        <Check :size="16" /> {{ acceptLabel }}
      </BaseButton>
      <BaseButton variant="ghost" :disabled="busy" @click="emit('reject', note.trim())">
        <X :size="16" /> Decline
      </BaseButton>
    </div>
  </div>
</template>

<style scoped>
.rental-request-actions {
  display: grid;
  gap: var(--space-3);
  width: 100%;
}
</style>
