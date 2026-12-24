import { ref } from 'vue'

// A themed "Are you sure?" box, used instead of the browser's plain confirm() pop-up.
// Any page can ask a question; the one <ConfirmDialog /> in App.vue shows it.
//
//   if (!(await askConfirm({ title: 'Delete this meet?', confirmLabel: 'Delete' }))) return
//
//   title         the question
//   message       an optional line under it, e.g. "This cannot be undone."
//   confirmLabel  the main button, e.g. "Delete" (the other button says "Go back")
//   tone          'danger' (warning icon, the default) for removing things,
//                 'question' for other choices, such as approving a business

// The question on screen: { title, message, confirmLabel, tone, resolve } or null.
const request = ref(null)

export function askConfirm({ title, message = '', confirmLabel = 'Confirm', tone = 'danger' }) {
  request.value?.resolve(false) // a newer question replaces an unanswered one
  return new Promise((resolve) => {
    request.value = { title, message, confirmLabel, tone, resolve }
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
