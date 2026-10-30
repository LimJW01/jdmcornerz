<script setup>
import { computed, ref, useId } from 'vue'
import { Check } from 'lucide-vue-next'
import { useFieldCompletion } from '@/shared/composables/useFieldCompletion'

// One numbered step of a long form ("1 The car", "2 Price and location"...). The number turns into
// a tick once every required field in the step is filled in, so people see at a glance what is left.
// Steps follow each other down a line, like a route.
//   <FormSection :step="1" title="The car" hint="What you are selling" :icon="CarFront">
//     ...fields...
//   </FormSection>
defineProps({
  step: { type: Number, required: true },
  title: { type: String, required: true },
  hint: { type: String, default: '' },
  icon: { type: [Object, Function], default: null },
})

const section = ref(null)
const titleId = useId()
const { total, filled } = useFieldCompletion(() => section.value)
const isOptional = computed(() => total.value === 0)
const isDone = computed(() => !isOptional.value && filled.value === total.value)
</script>

<template>
  <section
    ref="section"
    class="form-section"
    :class="{ 'form-section--done': isDone }"
    role="group"
    :aria-labelledby="titleId"
  >
    <span class="form-section__step" aria-hidden="true">
      <Transition name="form-section-pop" mode="out-in">
        <Check v-if="isDone" :size="16" :stroke-width="3" />
        <span v-else>{{ step }}</span>
      </Transition>
    </span>

    <div class="form-section__head">
      <h2 :id="titleId" class="form-section__title">
        <component :is="icon" v-if="icon" :size="17" />
        {{ title }}
        <span v-if="isOptional" class="form-section__tag">Optional</span>
        <span v-else-if="isDone" class="form-section__tag form-section__tag--done">Done</span>
      </h2>
      <p v-if="hint" class="form-section__hint">{{ hint }}</p>
    </div>

    <div class="form-section__body form-stack">
      <slot />
    </div>
  </section>
</template>

<style scoped>
/* Two columns: the step number on its line, then the heading and fields. */
.form-section {
  position: relative;
  display: grid;
  grid-template-columns: 34px 1fr;
  column-gap: var(--space-4);
  row-gap: var(--space-3);
}

/* The line down to the next step; it turns green once this step is done. */
.form-section:has(+ .form-section)::before {
  content: '';
  position: absolute;
  top: 40px;
  bottom: calc(-1 * var(--space-6) + 6px);
  left: 16px;
  width: 2px;
  border-radius: 2px;
  background: var(--color-border);
  transition: background 0.3s;
}

.form-section--done:has(+ .form-section)::before {
  background: linear-gradient(var(--color-success), var(--color-border));
}

.form-section__step {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: var(--gradient-cool);
  color: #fff;
  font-size: 15px;
  font-weight: 800;
  box-shadow: 0 4px 14px color-mix(in srgb, var(--color-blue) 35%, transparent);
  transition:
    background 0.3s,
    box-shadow 0.3s;
}

.form-section--done .form-section__step {
  background: var(--color-success);
  box-shadow: 0 4px 14px color-mix(in srgb, var(--color-success) 40%, transparent);
}

.form-section__head {
  align-self: center;
}

.form-section__title {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin: 0;
  font-size: 17px;
  color: var(--color-text);
}

.form-section__title > svg {
  color: var(--color-blue);
}

.form-section__tag {
  padding: 1px 9px;
  border-radius: var(--radius-pill);
  background: var(--color-surface-alt);
  color: var(--color-text-muted);
  font-family: var(--font-body);
  font-size: 12px;
  font-weight: 600;
}

.form-section__tag--done {
  background: var(--color-success-soft);
  color: var(--color-success);
}

.form-section__hint {
  margin: 2px 0 0;
  font-size: 13px;
  color: var(--color-text-muted);
}

/* The fields sit on a soft tinted card under the heading. */
.form-section__body {
  grid-column: 2;
  padding: 18px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: color-mix(in srgb, var(--color-surface-alt) 45%, var(--color-surface));
  transition:
    border-color 0.2s,
    box-shadow 0.2s;
}

.form-section__body:focus-within {
  border-color: color-mix(in srgb, var(--color-blue) 40%, var(--color-border));
  box-shadow: 0 8px 24px color-mix(in srgb, var(--color-blue) 10%, transparent);
}

.form-section-pop-enter-active {
  transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.form-section-pop-enter-from {
  transform: scale(0.3);
}

/* On a phone the fields use the full width, under the number and heading. */
@media (max-width: 560px) {
  .form-section {
    column-gap: var(--space-3);
  }

  .form-section__body {
    grid-column: 1 / -1;
    padding: 14px;
  }

  .form-section:has(+ .form-section)::before {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .form-section-pop-enter-active {
    transition: none;
  }
}
</style>
