<script setup>
// An on/off switch with a title and a line of help, e.g. "As soon as possible" on a tow request.
// Switched on, its lamp lights up and the LED strip runs along the bottom.
//   <BaseSwitch v-model="form.asap" label="As soon as possible" hint="They call you right away." />
defineProps({
  label: { type: String, required: true },
  hint: { type: String, required: true },
  disabled: { type: Boolean, default: false },
})

const isOn = defineModel({ type: Boolean, required: true })
</script>

<template>
  <button
    type="button"
    class="choice-card base-switch"
    :class="{ 'choice-card--on': isOn }"
    role="switch"
    :aria-checked="isOn"
    :disabled="disabled"
    @click="isOn = !isOn"
  >
    <span class="base-switch__track" aria-hidden="true" />
    <span>
      <strong>{{ label }}</strong>
      <small>{{ hint }}</small>
    </span>
  </button>
</template>

<style scoped>
.base-switch:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.base-switch__track {
  position: relative;
  flex-shrink: 0;
  width: 42px;
  height: 22px;
  border: 1px solid color-mix(in srgb, var(--color-text) 45%, var(--color-border));
  border-radius: var(--radius-md);
  background: var(--color-surface-alt);
}

.base-switch__track::before {
  content: '';
  position: absolute;
  inset: 3px 21px 3px 3px;
  border-radius: var(--radius-sm);
  background: var(--color-text-muted);
  transition:
    transform 0.18s,
    background-color 0.18s;
}

[aria-checked='true'] .base-switch__track::before {
  background: var(--color-led);
  box-shadow: 0 0 10px var(--color-led);
  transform: translateX(18px);
}
</style>
