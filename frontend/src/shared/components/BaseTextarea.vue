<script setup>
import { nextTick, onMounted, ref, watch } from 'vue'

// A text box for longer writing (descriptions, notes). It grows taller as you type, so there is
// never a small box with its own scrollbar, and shows how much is used, e.g. "120 / 2000".
// The counter turns red when 90% of the limit is used.
const props = defineProps({
  minlength: { type: Number, default: null },
  maxlength: { type: Number, required: true },
  rows: { type: Number, default: 4 }, // the starting height, in lines
  placeholder: { type: String, default: '' },
  required: { type: Boolean, default: false },
})

const text = defineModel({ type: String, default: '' })
const textarea = ref(null)

function fitHeightToText() {
  const box = textarea.value
  if (!box) return
  box.style.height = 'auto'
  box.style.height = `${box.scrollHeight + 2}px` // + the 1px top and bottom borders
}

watch(text, () => nextTick(fitHeightToText))
onMounted(fitHeightToText)
</script>

<template>
  <span class="textarea-field">
    <textarea
      ref="textarea"
      v-model="text"
      :rows="rows"
      :minlength="minlength"
      :maxlength="maxlength"
      :placeholder="placeholder"
      :required="required"
    />
    <span
      class="textarea-field__count"
      :class="{ 'textarea-field__count--near-limit': text.length >= props.maxlength * 0.9 }"
    >
      {{ text.length }} / {{ maxlength }}
    </span>
  </span>
</template>

<style scoped>
.textarea-field {
  display: grid;
  gap: 4px;
}

.textarea-field textarea {
  resize: none;
  overflow: hidden;
}

.textarea-field__count {
  justify-self: end;
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  color: var(--color-text-muted);
}

.textarea-field__count--near-limit {
  color: var(--color-accent);
  font-weight: 600;
}
</style>
