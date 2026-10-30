import { onBeforeUnmount, ref } from 'vue'

// A pop-up panel (a dropdown list or a calendar) shown on top of the page, so a card's edge never
// cuts it off. It is placed right under its button, or above it when there is not enough room
// below, and it closes when the visitor clicks anywhere else. Used by BaseSelect and BaseDatePicker.
//
//   trigger      ref to the button that opens the panel
//   panel        ref to the panel itself
//   panelHeight  roughly how tall the panel is, to decide whether it fits below the button
//   minWidth     the panel is at least this wide (and never narrower than the button)
export function useFloatingPanel(trigger, panel, { panelHeight, minWidth = 0 }) {
  const open = ref(false)
  const panelStyle = ref({})

  function placePanel() {
    const rect = trigger.value.getBoundingClientRect()
    const width = Math.min(Math.max(rect.width, minWidth), window.innerWidth - 16)
    const roomBelow = window.innerHeight - rect.bottom
    const openUp = roomBelow < panelHeight && rect.top > roomBelow
    panelStyle.value = {
      // keep the panel inside the screen on narrow phones
      left: `${Math.max(8, Math.min(rect.left, window.innerWidth - width - 8))}px`,
      width: `${width}px`,
      ...(openUp
        ? { bottom: `${window.innerHeight - rect.top + 6}px` }
        : { top: `${rect.bottom + 6}px` }),
    }
  }

  function handleOutsidePointer(event) {
    if (!trigger.value?.contains(event.target) && !panel.value?.contains(event.target)) {
      closePanel()
    }
  }

  function addListeners() {
    document.addEventListener('pointerdown', handleOutsidePointer)
    window.addEventListener('resize', placePanel)
    window.addEventListener('scroll', placePanel, true)
  }

  function removeListeners() {
    document.removeEventListener('pointerdown', handleOutsidePointer)
    window.removeEventListener('resize', placePanel)
    window.removeEventListener('scroll', placePanel, true)
  }

  function openPanel() {
    if (open.value) return
    placePanel()
    open.value = true
    addListeners()
  }

  function closePanel(returnFocus = false) {
    if (!open.value) return
    open.value = false
    removeListeners()
    if (returnFocus) trigger.value?.focus()
  }

  onBeforeUnmount(removeListeners)

  return { open, panelStyle, openPanel, closePanel }
}
