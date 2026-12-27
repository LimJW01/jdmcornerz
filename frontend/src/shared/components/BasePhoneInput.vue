<script setup>
import { computed, ref, watchEffect } from 'vue'
import { Phone } from 'lucide-vue-next'
import { formatNationalPhone, isValidNationalPhone, toNationalDigits } from '@/shared/utils/phone'
import { showTidiedText } from '@/shared/utils/textField'
import { t } from '@/shared/composables/useLanguage'

// A Malaysian phone number field: "+60" is fixed in front, the number is spaced while typing
// (12-345 6789), and the form will not submit a number that cannot be real.
// Typing or pasting "012-345 6789" or "+6012..." also works: the 0 / 60 is dropped.
// The value is shared via v-model as "+60 12-345 6789", or '' when empty.
defineProps({
  required: { type: Boolean, default: false },
})

const phone = defineModel({ type: String, default: '' })
const input = ref(null)

const MAX_NATIONAL_DIGITS = 10

const shownText = computed(() => formatNationalPhone(toNationalDigits(phone.value)))

function handleInput(event) {
  const digits = toNationalDigits(event.target.value).slice(0, MAX_NATIONAL_DIGITS)
  const text = formatNationalPhone(digits)
  phone.value = digits ? `+60 ${text}` : ''
  showTidiedText(event.target, text)
}

// The form shows this message under the field and will not submit while the number is wrong.
watchEffect(() => {
  const digits = toNationalDigits(phone.value)
  input.value?.setCustomValidity(
    digits && !isValidNationalPhone(digits)
      ? t('Please enter a valid Malaysian number, e.g. 12-345 6789.')
      : '',
  )
})
</script>

<template>
  <span class="input-shell">
    <Phone :size="16" />
    <span class="input-shell__unit">+60</span>
    <input
      ref="input"
      type="tel"
      inputmode="tel"
      autocomplete="tel-national"
      placeholder="12-345 6789"
      :value="shownText"
      :required="required"
      @input="handleInput"
    />
  </span>
</template>
