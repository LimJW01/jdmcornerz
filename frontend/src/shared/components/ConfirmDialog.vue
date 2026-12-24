<script setup>
import { nextTick, ref, watch } from 'vue'
import { CircleHelp, TriangleAlert } from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import { useConfirmDialog } from '@/shared/composables/useConfirm'

// The themed "Are you sure?" box. It is placed once in App.vue; pages open it with askConfirm().
// It uses the browser's <dialog> element, which keeps the keyboard inside the box while it is open
// and closes on Escape. Clicking the dark area around the box also counts as "Go back".
const { request, answer } = useConfirmDialog()
const dialog = ref(null)

watch(request, async (current) => {
  await nextTick()
  if (current && !dialog.value.open) dialog.value.showModal()
  if (!current && dialog.value.open) dialog.value.close()
})
</script>

<template>
  <dialog
    ref="dialog"
    class="confirm-dialog"
    aria-labelledby="confirm-dialog-title"
    @cancel.prevent="answer(false)"
    @click.self="answer(false)"
  >
    <div v-if="request" class="confirm-dialog__body">
      <span class="confirm-dialog__icon" :class="`confirm-dialog__icon--${request.tone}`">
        <TriangleAlert v-if="request.tone === 'danger'" :size="22" />
        <CircleHelp v-else :size="22" />
      </span>
      <h2 id="confirm-dialog-title">{{ request.title }}</h2>
      <p v-if="request.message">{{ request.message }}</p>
      <div class="confirm-dialog__actions">
        <BaseButton variant="ghost" @click="answer(false)">Go back</BaseButton>
        <BaseButton @click="answer(true)">{{ request.confirmLabel }}</BaseButton>
      </div>
    </div>
  </dialog>
</template>

<style scoped>
.confirm-dialog {
  width: min(400px, calc(100vw - 32px));
  padding: 0;
  border: 1px solid var(--color-border);
  border-radius: 20px;
  background: var(--color-surface);
  color: var(--color-text);
  box-shadow: var(--shadow-card-hover);
}

.confirm-dialog[open] {
  animation: picker-pop 0.16s ease-out;
}

.confirm-dialog::backdrop {
  background: rgba(10, 12, 25, 0.55);
  -webkit-backdrop-filter: blur(3px);
  backdrop-filter: blur(3px);
}

.confirm-dialog__body {
  display: grid;
  justify-items: center;
  gap: var(--space-2);
  padding: 26px 24px 22px;
  text-align: center;
}

.confirm-dialog__icon {
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  border-radius: 14px;
}

.confirm-dialog__icon--danger {
  color: var(--color-accent);
  background: var(--color-accent-soft);
}

.confirm-dialog__icon--question {
  color: var(--color-blue);
  background: var(--color-blue-soft);
}

.confirm-dialog h2 {
  margin: var(--space-1) 0 0;
  font-size: 18px;
}

.confirm-dialog p {
  margin: 0;
  font-size: 14px;
  color: var(--color-text-muted);
}

.confirm-dialog__actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-2);
  width: 100%;
  margin-top: var(--space-3);
}
</style>
