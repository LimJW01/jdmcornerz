<script setup>
import { computed, ref, watchEffect } from 'vue'
import { onlyDigits, showTidiedText } from '@/shared/utils/textField'
import { t } from '@/shared/composables/useLanguage'

// A whole-number field that adds thousands separators while typing (150,000), with an optional
// unit inside the box ("RM" in front, "km" behind) and without the browser's tiny up/down arrows.
// Phones show the number keypad. The value is shared via v-model as a number, or null when empty.
//
//   prefix / suffix  a unit shown inside the box, e.g. prefix="RM" or suffix="km"
//   min / max        the allowed range; the form will not submit outside it
//   groupDigits      false for numbers like a year (2005, not 2,005)
//   label            read aloud by screen readers when the field has no <label> around it
const props = defineProps({
  prefix: { type: String, default: '' },
  suffix: { type: String, default: '' },
  min: { type: Number, default: null },
  max: { type: Number, default: null },
  groupDigits: { type: Boolean, default: true },
  label: { type: String, default: undefined },
  required: { type: Boolean, default: false },
  placeholder: { type: String, default: '' },
})

const value = defineModel({ type: Number, default: null })
const input = ref(null)

const MAX_DIGITS = 12

function toText(number) {
  if (number === null) return ''
  return props.groupDigits ? number.toLocaleString('en-MY') : String(number)
}

function withUnit(number) {
  return [props.prefix, toText(number), props.suffix].filter(Boolean).join(' ')
}

function handleInput(event) {
  const digits = onlyDigits(event.target.value).slice(0, MAX_DIGITS)
  const number = digits === '' ? null : Number(digits)
  value.value = number
  showTidiedText(event.target, toText(number))
}

// Out of range: the form shows this message under the field and will not submit.
const rangeMessage = computed(() => {
  if (value.value === null) return ''
  if (props.min !== null && value.value < props.min) {
    return t('Please enter at least {withUnit}.', { withUnit: withUnit(props.min) })
  }
  if (props.max !== null && value.value > props.max) {
    return t('Please enter no more than {withUnit}.', { withUnit: withUnit(props.max) })
  }
  return ''
})

watchEffect(() => input.value?.setCustomValidity(rangeMessage.value))
</script>

<template>
  <span class="input-shell">
    <span v-if="prefix" class="input-shell__unit">{{ prefix }}</span>
    <input
      ref="input"
      type="text"
      inputmode="numeric"
      autocomplete="off"
      :value="toText(value)"
      :required="required"
      :placeholder="placeholder"
      :aria-label="label"
      @input="handleInput"
    />
    <span v-if="suffix" class="input-shell__unit">{{ suffix }}</span>
  </span>
</template>
