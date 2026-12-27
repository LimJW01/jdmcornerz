import { ref } from 'vue'
import { t } from '@/shared/composables/useLanguage'

// A themed "Are you sure?" box, used instead of the browser's plain confirm() pop-up.
// Any page can ask a question; the one <ConfirmDialog /> in App.vue shows it.
//
//   if (!(await askConfirm({ title: 'Delete this meet?', confirmLabel: 'Delete' }))) return
//
//   title         the question
//   message       an optional line under it, e.g. "This cannot be undone."
//   confirmLabel  the main button, e.g. "Delete" (the other button says "Go back")

// The question on screen: { title, message, confirmLabel, resolve } or null.
const request = ref(null)

export function askConfirm({ title, message = '', confirmLabel = t('Confirm') }) {
  request.value?.resolve(false) // a newer question replaces an unanswered one
  return new Promise((resolve) => {
    request.value = { title, message, confirmLabel, resolve }
  })
}

// Used only by ConfirmDialog.vue.
export function useConfirmDialog() {
  function answer(confirmed) {
    request.value?.resolve(confirmed)
    request.value = null
  }
  return { request, answer }
}
