<script setup>
import { computed } from 'vue'
import { t } from '@/shared/composables/useLanguage'

// A set of tick-boxes shown as round "chips", for choosing several things at once
// (e.g. the car brands a workshop works on). The chosen values are shared via v-model.
//   <BaseCheckboxGroup v-model="brands" :options="CAR_BRAND_OPTIONS" label="Car brands" />
// Options are fixed texts (shown translated); they can be grouped under a small heading with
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
        class="choice-chip"
        :class="{ 'choice-chip--on': selected.includes(option) }"
      >
        <input v-model="selected" type="checkbox" :value="option" />
        {{ t(option) }}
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
  font-size: 13px;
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

.choice-chip:has(input:focus-visible) {
  outline: 2px solid var(--color-text);
  outline-offset: 2px;
}
</style>
