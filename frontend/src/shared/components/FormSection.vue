<script setup>
import { computed, ref, useId } from 'vue'
import { Check } from 'lucide-vue-next'
import { useFieldCompletion } from '@/shared/composables/useFieldCompletion'
import { t } from '@/shared/composables/useLanguage'

// One numbered step of a long form ("1 The car", "2 Price and location"...). The number turns into
// a tick once every required field in the step is filled in, so people see at a glance what is left.
//   <FormSection :step="1" title="The car" hint="What you are selling">
//     ...fields...
//   </FormSection>
defineProps({
  step: { type: Number, required: true },
  title: { type: String, required: true },
  hint: { type: String, default: '' },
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
        <Check v-if="isDone" :size="18" />
        <span v-else>{{ step }}</span>
      </Transition>
    </span>

    <div class="form-section__head">
      <h2 :id="titleId" class="form-section__title">
        {{ title }}
        <span v-if="isOptional" class="form-section__tag">{{ t('Optional') }}</span>
      </h2>
      <p v-if="hint" class="form-section__hint">{{ hint }}</p>
    </div>

    <div class="form-section__body form-stack">
      <slot />
    </div>
  </section>
</template>

<style scoped>
/* Two columns: the step number, then the heading and fields. A thin line starts each new step. */
.form-section {
  display: grid;
  grid-template-columns: 34px minmax(0, 1fr);
  column-gap: var(--space-4);
  row-gap: var(--space-6);
}

.form-section + .form-section {
  padding-top: var(--space-8);
  border-top: 1px solid var(--color-border);
}

.form-section__step {
  padding-top: 5px;
  color: var(--color-text-muted);
  font-family: var(--font-display);
  font-size: 15px;
  line-height: 1;
}

.form-section--done .form-section__step {
  color: var(--color-success);
}

.form-section__title {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin: 0;
  font-size: 20px;
}

.form-section__tag {
  color: var(--color-text-muted);
  font-size: 13px;
  font-weight: 400;
  letter-spacing: 0;
}

.form-section__hint {
  margin: 2px 0 0;
  font-size: 14px;
  color: var(--color-text-muted);
}

.form-section__body {
  grid-column: 2;
  gap: var(--space-4);
}

.form-section-pop-enter-active {
  transition: transform 0.2s ease-out;
}

.form-section-pop-enter-from {
  transform: scale(0.3);
}

/* On a phone the fields use the full width, under the number and heading. */
@media (max-width: 560px) {
  .form-section {
    column-gap: var(--space-2);
  }

  .form-section__body {
    grid-column: 1 / -1;
  }
}
</style>
