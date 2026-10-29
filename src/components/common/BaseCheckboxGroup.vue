<script setup>
import { computed } from 'vue'

// A set of tick-boxes shown as round "chips", for choosing several things at once
// (e.g. the car brands a workshop works on). The chosen values are shared via v-model.
//   <BaseCheckboxGroup v-model="brands" :options="CAR_BRAND_OPTIONS" label="Car brands" />
// Options are strings; they can be grouped under a small heading with
// { group: 'Japan', options: [...] }, the same way as in BaseSelect.
const props = defineProps({
  options: { type: Array, required: true },
  label: { type: String, required: true }, // read out by screen readers
})

const selected = defineModel({ type: Array, required: true })

// The options as sections: [{ group, options }], where loose options get a section without heading.
const sections = computed(() =>
  props.options.map((option) => (option.group ? option : { group: '', options: [option] })),
)
</script>

<template>
  <div class="checkbox-group" role="group" :aria-label="label">
    <template v-for="section in sections" :key="section.group || section.options[0]">
      <span v-if="section.group" class="checkbox-group__heading">{{ section.group }}</span>
      <label
        v-for="option in section.options"
        :key="option"
        class="checkbox-group__chip"
        :class="{ 'checkbox-group__chip--on': selected.includes(option) }"
      >
        <input v-model="selected" type="checkbox" :value="option" />
        {{ option }}
      </label>
    </template>
  </div>
</template>

<style scoped>
.checkbox-group {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

/* a heading starts a new line, e.g. "Japan" */
.checkbox-group__heading {
  flex-basis: 100%;
  margin-top: var(--space-2);
  color: var(--color-text-muted);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.checkbox-group__heading:first-child {
  margin-top: 0;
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
