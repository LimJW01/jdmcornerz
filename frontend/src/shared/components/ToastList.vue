<script setup>
import { CircleCheck, TriangleAlert, X } from 'lucide-vue-next'
import { useToastList } from '@/shared/composables/useToast'

// The slide-in messages shown by showToast(). Placed once in App.vue.
// Bottom-right on computers, bottom-centre on phones. Screen readers read each one out.
const { toasts, dismissToast } = useToastList()
</script>

<template>
  <div class="toast-list" role="status" aria-live="polite">
    <TransitionGroup name="toast">
      <div v-for="toast in toasts" :key="toast.id" class="toast" :class="`toast--${toast.tone}`">
        <TriangleAlert v-if="toast.tone === 'error'" :size="18" class="toast__icon" />
        <CircleCheck v-else :size="18" class="toast__icon" />
        <span>{{ toast.text }}</span>
        <button
          type="button"
          class="toast__close"
          aria-label="Close"
          @click="dismissToast(toast.id)"
        >
          <X :size="15" />
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.toast-list {
  position: fixed;
  right: 20px;
  bottom: 20px;
  z-index: 1100;
  display: grid;
  justify-items: end;
  gap: var(--space-2);
  width: min(380px, calc(100vw - 32px));
  pointer-events: none;
}

.toast {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 10px 12px 14px;
  border: 1px solid var(--color-border);
  border-left: 4px solid var(--color-success);
  border-radius: 14px;
  background: var(--color-surface);
  color: var(--color-text);
  box-shadow: var(--shadow-card-hover);
  font-size: 14px;
  pointer-events: auto;
}

.toast--error {
  border-left-color: var(--color-accent);
}

.toast__icon {
  color: var(--color-success);
}

.toast--error .toast__icon {
  color: var(--color-accent);
}

.toast__close {
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  margin-left: auto;
  border: 0;
  border-radius: var(--radius-sm);
  background: none;
  color: var(--color-text-muted);
  cursor: pointer;
}

.toast__close:hover {
  background: var(--color-surface-alt);
}

/* slide in from the right, fade out */
.toast-enter-active,
.toast-leave-active {
  transition:
    opacity 0.25s ease,
    transform 0.25s ease;
}

.toast-enter-from {
  opacity: 0;
  transform: translateX(40px);
}

.toast-leave-to {
  opacity: 0;
  transform: scale(0.95);
}

@media (max-width: 640px) {
  .toast-list {
    left: 16px;
    right: 16px;
    bottom: 16px;
    width: auto;
    justify-items: stretch;
  }

  .toast-enter-from {
    transform: translateY(30px);
  }
}
</style>
