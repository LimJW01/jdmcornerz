import { ref } from 'vue'

// Small messages that slide in at the corner after an action ("Meet posted", "Car removed")
// and fade away by themselves. Any page can show one; the one <ToastList /> in App.vue shows them.
//
//   showToast('Meet posted')
//   showToast('That did not work. Please try again.', 'error')

const TOAST_SECONDS = 4

const toasts = ref([]) // [{ id, text, tone }]
let nextId = 1

export function dismissToast(id) {
  toasts.value = toasts.value.filter((toast) => toast.id !== id)
}

export function showToast(text, tone = 'success') {
  const id = nextId++
  toasts.value = [...toasts.value, { id, text, tone }]
  setTimeout(() => dismissToast(id), TOAST_SECONDS * 1000)
}

// Used only by ToastList.vue.
export function useToastList() {
  return { toasts, dismissToast }
}
