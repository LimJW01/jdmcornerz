<script setup>
import { computed, ref } from 'vue'
import { CircleCheckBig, Sparkles } from 'lucide-vue-next'
import { useFieldCompletion } from '@/shared/composables/useFieldCompletion'

// The bar at the top of a long form: "Your listing is 60% ready", filling up as the required
// fields are done. Put it first inside the <form>.
//   <FormProgress noun="listing" />
defineProps({
  noun: { type: String, required: true }, // e.g. "listing", "booking request"
})

const bar = ref(null)
const { total, filled } = useFieldCompletion(() => bar.value?.closest('form'))

const percent = computed(() => (total.value ? Math.round((filled.value / total.value) * 100) : 0))
const isDone = computed(() => total.value > 0 && filled.value === total.value)
const left = computed(() => total.value - filled.value)
</script>

<template>
  <div ref="bar" class="form-progress" :class="{ 'form-progress--done': isDone }">
    <div class="form-progress__text">
      <strong>
        <component :is="isDone ? CircleCheckBig : Sparkles" :size="16" />
        {{ isDone ? `Your ${noun} is ready to send` : `Your ${noun} is ${percent}% ready` }}
      </strong>
      <span v-if="!isDone">{{ left }} required {{ left === 1 ? 'field' : 'fields' }} to go</span>
    </div>
    <div
      class="form-progress__track"
      role="progressbar"
      :aria-valuenow="percent"
      aria-valuemin="0"
      aria-valuemax="100"
      :aria-label="`${noun} completion`"
    >
      <div class="form-progress__fill" :style="{ width: `${percent}%` }" />
    </div>
  </div>
</template>

<style scoped>
.form-progress {
  display: grid;
  gap: 8px;
  padding: 14px 16px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: color-mix(in srgb, var(--color-blue) 5%, var(--color-surface));
  transition:
    background 0.3s,
    border-color 0.3s;
}

.form-progress--done {
  border-color: color-mix(in srgb, var(--color-success) 40%, var(--color-border));
  background: color-mix(in srgb, var(--color-success) 8%, var(--color-surface));
}

.form-progress__text {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 4px var(--space-3);
  font-size: 14px;
}

.form-progress__text strong {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--color-text);
}

.form-progress__text strong > svg {
  color: var(--color-blue);
}

.form-progress--done .form-progress__text strong {
  color: var(--color-success);
}

.form-progress--done .form-progress__text strong > svg {
  color: inherit;
}

.form-progress__text span {
  font-size: 13px;
  color: var(--color-text-muted);
}

.form-progress__track {
  height: 8px;
  overflow: hidden;
  border-radius: var(--radius-pill);
  background: var(--color-surface-alt);
}

.form-progress__fill {
  height: 100%;
  border-radius: inherit;
  background: var(--gradient-cool);
  transition:
    width 0.4s cubic-bezier(0.22, 1, 0.36, 1),
    background 0.3s;
}

.form-progress--done .form-progress__fill {
  background: var(--color-success);
}

@media (prefers-reduced-motion: reduce) {
  .form-progress__fill {
    transition: none;
  }
}
</style>
