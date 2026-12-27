<script setup>
import { ref } from 'vue'
import BaseButton from '@/shared/components/BaseButton.vue'
import BaseNumberInput from '@/shared/components/BaseNumberInput.vue'
import BaseTextarea from '@/shared/components/BaseTextarea.vue'
import { t } from '@/shared/composables/useLanguage'

// Where a workshop fills in its price for a job (or changes it: pass its `quote`). It does not
// save anything itself: it announces "submit" with the price and message.
const props = defineProps({
  quote: { type: Object, default: null },
  busy: { type: Boolean, default: false },
})

const emit = defineEmits(['submit', 'cancel'])

const price = ref(props.quote?.price ?? null)
const message = ref(props.quote?.message ?? '')
</script>

<template>
  <form class="quote-form" @submit.prevent="emit('submit', { price, message: message.trim() })">
    <label>
      {{ t('Your price') }}
      <BaseNumberInput v-model="price" required :min="1" :max="1000000" prefix="RM" />
    </label>
    <label>
      {{ t('What it includes') }}
      <BaseTextarea
        v-model="message"
        required
        :minlength="5"
        :maxlength="500"
        :rows="2"
        :placeholder="
          t('e.g. New Exedy clutch kit and labour, ready in 1 day. Flywheel skimming is extra.')
        "
      />
    </label>
    <div class="button-row">
      <BaseButton type="submit" :loading="busy">
        {{ quote ? t('Save quote') : t('Send quote') }}
      </BaseButton>
      <BaseButton variant="ghost" :disabled="busy" @click="emit('cancel')">{{
        t('Cancel')
      }}</BaseButton>
    </div>
  </form>
</template>

<style scoped>
.quote-form {
  display: grid;
  grid-template-columns: 180px minmax(0, 1fr);
  gap: var(--space-3) var(--space-4);
  padding-top: var(--space-4);
  border-top: 1px solid var(--color-border);
}

.button-row {
  grid-column: 1 / -1;
}

@media (max-width: 640px) {
  .quote-form {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
