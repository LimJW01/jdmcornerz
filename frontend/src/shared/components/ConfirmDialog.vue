<script setup>
import { nextTick, ref, watch } from 'vue'
import BaseButton from '@/shared/components/BaseButton.vue'
import { useConfirmDialog } from '@/shared/composables/useConfirm'
import { t } from '@/shared/composables/useLanguage'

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
      <h2 id="confirm-dialog-title">{{ request.title }}</h2>
      <p v-if="request.message">{{ request.message }}</p>
      <div class="confirm-dialog__actions">
        <BaseButton variant="ghost" @click="answer(false)">{{ t('Go back') }}</BaseButton>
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
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  color: var(--color-text);
  box-shadow: var(--shadow-popup);
}

.confirm-dialog[open] {
  animation: picker-pop 0.16s ease-out;
}

.confirm-dialog::backdrop {
  background: rgba(10, 11, 12, 0.6);
}

.confirm-dialog__body {
  display: grid;
  gap: var(--space-2);
  padding: 26px 24px 24px;
}

.confirm-dialog h2 {
  margin: 0;
  font-size: 20px;
}

.confirm-dialog p {
  margin: 0;
  color: var(--color-text-muted);
}

.confirm-dialog__actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-2);
  width: 100%;
  margin-top: var(--space-4);
}
</style>
