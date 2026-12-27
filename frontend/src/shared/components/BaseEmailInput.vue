<script setup>
import { computed, ref } from 'vue'
import { Mail } from 'lucide-vue-next'
import { suggestEmail } from '@/shared/utils/email'
import { t } from '@/shared/composables/useLanguage'
import TranslatedText from '@/shared/components/TranslatedText.vue'

// An email field that spots a typo in common addresses and offers the fix in one tap:
// "Did you mean ahmad@gmail.com?" (shown once the visitor leaves the field, not while typing).
defineProps({
  required: { type: Boolean, default: false },
})

const email = defineModel({ type: String, default: '' })

const hasLeftField = ref(false)
const suggestion = computed(() => (hasLeftField.value ? suggestEmail(email.value) : ''))
</script>

<template>
  <span class="email-input">
    <span class="input-shell">
      <Mail :size="17" />
      <input
        v-model="email"
        type="email"
        :required="required"
        autocomplete="email"
        placeholder="you@example.com"
        @blur="hasLeftField = true"
      />
    </span>
    <span v-if="suggestion" class="email-input__suggestion" role="status">
      <TranslatedText :text="t('Did you mean {email}?')">
        <template #email>
          <button type="button" @click="email = suggestion">{{ suggestion }}</button>
        </template>
      </TranslatedText>
    </span>
  </span>
</template>

<style scoped>
.email-input {
  display: grid;
  gap: 6px;
}

.email-input__suggestion {
  font-size: 13px;
  font-weight: 400;
  color: var(--color-text-muted);
}

.email-input__suggestion button {
  padding: 0;
  border: 0;
  background: none;
  color: var(--color-text);
  font-family: inherit;
  font-size: inherit;
  font-weight: 600;
  text-decoration: underline;
  cursor: pointer;
}
</style>
