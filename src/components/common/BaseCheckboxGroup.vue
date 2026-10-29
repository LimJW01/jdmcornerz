<script setup>
// A set of tick-boxes shown as round "chips", for choosing several things at once
// (e.g. the car brands a workshop works on). The chosen values are shared via v-model.
//   <BaseCheckboxGroup v-model="brands" :options="CAR_BRANDS" label="Car brands" />
defineProps({
  options: { type: Array, required: true }, // a list of strings
  label: { type: String, required: true }, // read out by screen readers
})

const selected = defineModel({ type: Array, required: true })
</script>

<template>
  <div class="checkbox-group" role="group" :aria-label="label">
    <label
      v-for="option in options"
      :key="option"
      class="checkbox-group__chip"
      :class="{ 'checkbox-group__chip--on': selected.includes(option) }"
    >
      <input v-model="selected" type="checkbox" :value="option" />
      {{ option }}
    </label>
  </div>
</template>

<style scoped>
.checkbox-group {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

/* the real tick-box is hidden; the whole chip is the clickable label */
.checkbox-group input {
  position: absolute;
  opacity: 0;
  pointer-events: none;
}

.checkbox-group__chip {
  display: inline-flex;
  padding: 6px 12px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-pill);
  background: var(--color-surface);
  color: var(--color-text);
  font-size: 13px;
  cursor: pointer;
  transition:
    background-color 0.15s,
    border-color 0.15s,
    color 0.15s;
}

.checkbox-group__chip:hover {
  border-color: color-mix(in srgb, var(--color-blue) 45%, var(--color-border));
}

.checkbox-group__chip--on {
  border-color: var(--color-blue);
  background: var(--color-blue-soft);
  color: var(--color-blue);
  font-weight: 600;
}

.checkbox-group__chip:has(input:focus-visible) {
  outline: 2px solid var(--color-blue);
  outline-offset: 2px;
}
</style>
