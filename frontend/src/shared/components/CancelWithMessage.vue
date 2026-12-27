<script setup>
import { ref } from 'vue'
import BaseButton from '@/shared/components/BaseButton.vue'
import { t } from '@/shared/composables/useLanguage'

// For a business or car owner backing out of something they already confirmed: a quiet button that
// opens a small form, so the customer can be told why. Announces "cancel" with the message.
//   <CancelWithMessage label="Cancel booking" :busy="busy" @cancel="(note) => ..." />
defineProps({
  label: { type: String, required: true },
  busy: { type: Boolean, default: false },
  variant: { type: String, default: 'ghost' }, // the look of the closed button, see BaseButton
})

const emit = defineEmits(['cancel'])

const open = ref(false)
const message = ref('')
</script>

<template>
  <BaseButton v-if="!open" :variant="variant" :disabled="busy" @click="open = true">
    {{ label }}
  </BaseButton>
  <form v-else class="cancel-with-message" @submit.prevent="emit('cancel', message.trim())">
    <label>
      {{ t('Why? They will see this (optional)') }}
      <input
        v-model="message"
        type="text"
        maxlength="500"
        :placeholder="t('e.g. Sorry, something came up that day')"
      />
    </label>
    <div class="button-row">
      <BaseButton type="submit" :loading="busy">{{ label }}</BaseButton>
      <BaseButton variant="ghost" :disabled="busy" @click="open = false">{{
        t('Keep it')
      }}</BaseButton>
    </div>
  </form>
</template>

<style scoped>
.cancel-with-message {
  flex: 1 1 100%;
  display: grid;
  gap: var(--space-3);
}

label {
  display: grid;
  gap: var(--space-1);
  font-size: 13px;
  color: var(--color-text-muted);
}
</style>
