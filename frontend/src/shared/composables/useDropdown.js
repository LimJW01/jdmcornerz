import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'

// A menu that opens under its button in the top bar (the account menu, the notification bell).
// It closes when the visitor clicks anywhere else, presses Escape, or moves to another page.
//   const root = ref(null)            // the element holding both the button and the menu
//   const { open } = useDropdown(root)
export function useDropdown(root) {
  const open = ref(false)
  const route = useRoute()

  function handleClickOutside(event) {
    if (root.value && !root.value.contains(event.target)) open.value = false
  }

  function handleKey(event) {
    if (event.key === 'Escape') open.value = false
  }

  onMounted(() => {
    document.addEventListener('click', handleClickOutside)
    document.addEventListener('keydown', handleKey)
  })

  onBeforeUnmount(() => {
    document.removeEventListener('click', handleClickOutside)
    document.removeEventListener('keydown', handleKey)
  })

  watch(
    () => route.fullPath,
    () => {
      open.value = false
    },
  )

  return { open }
}
