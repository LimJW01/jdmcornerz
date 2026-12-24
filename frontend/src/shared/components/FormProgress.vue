<script setup>
import { computed, ref } from 'vue'
import { CircleCheckBig } from 'lucide-vue-next'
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
        <CircleCheckBig v-if="isDone" :size="16" />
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
  gap: 10px;
  padding-bottom: var(--space-3);
}

.form-progress__text {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 4px var(--space-3);
}

.form-progress__text strong {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-weight: 500;
}

.form-progress--done .form-progress__text strong {
  color: var(--color-success);
}

.form-progress__text span {
  font-size: 13px;
  color: var(--color-text-muted);
}

/* a row of LEDs that lights up from left to right, like shift lights */
.form-progress__track {
  height: 6px;
  background: repeating-linear-gradient(90deg, var(--color-border) 0 10px, transparent 10px 13px);
}

.form-progress__fill {
  height: 100%;
  background: var(--led-strip);
  transition: width 0.4s steps(12);
}

.form-progress--done .form-progress__fill {
  background: repeating-linear-gradient(90deg, var(--color-success) 0 10px, transparent 10px 13px);
}
</style>
