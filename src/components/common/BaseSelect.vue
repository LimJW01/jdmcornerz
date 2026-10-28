<script setup>
import { computed, nextTick, onBeforeUnmount, ref, useId } from 'vue'
import { Check, ChevronDown } from 'lucide-vue-next'

// A styled dropdown that replaces the browser's built-in one (which cannot be restyled).
// The chosen value is shared with the parent via v-model.
//
//   label       placeholder text, e.g. "All brands" or "Choose brand"
//   options     a list of strings, or of { value, label } objects
//   allowEmpty  true:  the label is also a choice that clears the value (good for filters)
//               false: the label is only a placeholder (good for forms)
//   required    the surrounding form will not submit until something is chosen
//
// Keyboard: Enter / Space / arrow keys open it, arrows move, Enter picks, Escape closes,
// and typing a letter jumps to the first option starting with it.
const props = defineProps({
  label: { type: String, required: true },
  options: { type: Array, required: true },
  allowEmpty: { type: Boolean, default: true },
  required: { type: Boolean, default: false },
})

const selected = defineModel({ type: String, default: '' })

const uid = useId()

const items = computed(() => {
  const list = props.options.map((option) =>
    typeof option === 'string' ? { value: option, label: option } : option,
  )
  return props.allowEmpty ? [{ value: '', label: props.label }, ...list] : list
})

const current = computed(() => items.value.find((item) => item.value === selected.value) ?? null)
const showsPlaceholder = computed(() => !current.value || current.value.value === '')

const open = ref(false)
const activeIndex = ref(-1)
const trigger = ref(null)
const panel = ref(null)
const panelStyle = ref({})

// The list is shown on top of the page (so a card's edge never cuts it off), placed right under
// the button, or above it when there is not enough room below.
function placePanel() {
  const rect = trigger.value.getBoundingClientRect()
  const roomBelow = window.innerHeight - rect.bottom
  const openUp = roomBelow < 260 && rect.top > roomBelow
  panelStyle.value = {
    left: `${rect.left}px`,
    width: `${rect.width}px`,
    ...(openUp
      ? { bottom: `${window.innerHeight - rect.top + 6}px` }
      : { top: `${rect.bottom + 6}px` }),
  }
}

function scrollActiveIntoView() {
  panel.value
    ?.querySelector(`[data-index="${activeIndex.value}"]`)
    ?.scrollIntoView({ block: 'nearest' })
}

function handleOutsidePointer(event) {
  if (!trigger.value?.contains(event.target) && !panel.value?.contains(event.target)) {
    closeList()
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

async function openList() {
  if (open.value) return
  placePanel()
  open.value = true
  activeIndex.value = Math.max(
    0,
    items.value.findIndex((item) => item.value === selected.value),
  )
  addListeners()
  await nextTick()
  scrollActiveIntoView()
}

function closeList(returnFocus = false) {
  if (!open.value) return
  open.value = false
  removeListeners()
  if (returnFocus) trigger.value?.focus()
}

function choose(item) {
  selected.value = item.value
  closeList(true)
}

function move(step) {
  const count = items.value.length
  activeIndex.value = (activeIndex.value + step + count) % count
  scrollActiveIntoView()
}

function handleKeydown(event) {
  switch (event.key) {
    case 'ArrowDown':
    case 'ArrowUp':
      event.preventDefault()
      if (!open.value) openList()
      else move(event.key === 'ArrowDown' ? 1 : -1)
      break
    case 'Home':
    case 'End':
      if (open.value) {
        event.preventDefault()
        activeIndex.value = event.key === 'Home' ? 0 : items.value.length - 1
        scrollActiveIntoView()
      }
      break
    case 'Enter':
    case ' ':
      event.preventDefault()
      if (!open.value) openList()
      else if (activeIndex.value >= 0) choose(items.value[activeIndex.value])
      break
    case 'Escape':
      if (open.value) {
        event.preventDefault()
        closeList(true)
      }
      break
    case 'Tab':
      closeList()
      break
    default:
      // Typing a letter jumps to the next option that starts with it.
      if (event.key.length === 1 && /\S/.test(event.key)) {
        const letter = event.key.toLowerCase()
        const count = items.value.length
        for (let step = 1; step <= count; step++) {
          const index = (activeIndex.value + step) % count
          if (items.value[index].label.toLowerCase().startsWith(letter)) {
            if (!open.value) openList()
            activeIndex.value = index
            nextTick(scrollActiveIntoView)
            break
          }
        }
      }
  }
}

onBeforeUnmount(removeListeners)
</script>

<template>
  <div class="base-select" :class="{ 'base-select--open': open }">
    <button
      ref="trigger"
      type="button"
      class="base-select__trigger"
      role="combobox"
      aria-haspopup="listbox"
      :aria-expanded="open"
      :aria-controls="`${uid}-list`"
      :aria-label="current && current.value !== '' ? `${label}: ${current.label}` : label"
      :aria-activedescendant="open && activeIndex >= 0 ? `${uid}-opt-${activeIndex}` : undefined"
      @click="open ? closeList() : openList()"
      @keydown="handleKeydown"
    >
      <span
        class="base-select__value"
        :class="{ 'base-select__value--placeholder': showsPlaceholder }"
      >
        {{ current ? current.label : label }}
      </span>
      <ChevronDown :size="17" class="base-select__chevron" />
    </button>

    <!-- Invisible field so a "required" dropdown takes part in the form's normal checks. -->
    <input
      v-if="required"
      class="base-select__validator"
      tabindex="-1"
      aria-hidden="true"
      :value="selected"
      required
      @invalid="trigger?.focus()"
    />

    <Teleport to="body">
      <ul
        v-if="open"
        :id="`${uid}-list`"
        ref="panel"
        class="base-select__panel"
        role="listbox"
        :style="panelStyle"
      >
        <li
          v-for="(item, index) in items"
          :id="`${uid}-opt-${index}`"
          :key="item.value"
          :data-index="index"
          role="option"
          class="base-select__option"
          :class="{
            'base-select__option--active': index === activeIndex,
            'base-select__option--selected': item.value === selected,
            'base-select__option--empty': item.value === '',
          }"
          :aria-selected="item.value === selected"
          @mouseenter="activeIndex = index"
          @mousedown.prevent
          @click="choose(item)"
        >
          <span>{{ item.label }}</span>
          <Check v-if="item.value === selected" :size="16" />
        </li>
      </ul>
    </Teleport>
  </div>
</template>

<style scoped>
.base-select {
  position: relative;
  width: 100%;
}

.base-select__trigger {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  width: 100%;
  padding: 11px 12px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  color: var(--color-text);
  font-family: inherit;
  font-size: 14px;
  text-align: left;
  cursor: pointer;
  transition:
    border-color 0.15s,
    box-shadow 0.15s;
}

.base-select__trigger:hover {
  border-color: color-mix(in srgb, var(--color-blue) 45%, var(--color-border));
}

.base-select__trigger:focus-visible,
.base-select--open .base-select__trigger {
  outline: none;
  border-color: var(--color-blue);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-blue) 22%, transparent);
}

.base-select__value {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.base-select__value--placeholder {
  color: var(--color-text-muted);
}

.base-select__chevron {
  flex-shrink: 0;
  color: var(--color-text-muted);
  transition: transform 0.2s;
}

.base-select--open .base-select__chevron {
  transform: rotate(180deg);
  color: var(--color-blue);
}

.base-select__validator {
  position: absolute;
  left: 0;
  bottom: 0;
  width: 100%;
  height: 1px;
  opacity: 0;
  pointer-events: none;
}

/* ---------- The open list (shown on top of the page) ---------- */
.base-select__panel {
  position: fixed;
  z-index: 1000;
  max-height: 280px;
  margin: 0;
  padding: 6px;
  overflow-y: auto;
  list-style: none;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 14px;
  box-shadow:
    var(--shadow-card-hover),
    0 0 0 1px color-mix(in srgb, var(--color-blue) 8%, transparent);
  font-family: var(--font-body);
  animation: select-pop 0.14s ease-out;
  scrollbar-width: thin;
}

@keyframes select-pop {
  from {
    opacity: 0;
    transform: translateY(-4px) scale(0.98);
  }
}

.base-select__option {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  padding: 9px 10px;
  border-radius: 9px;
  color: var(--color-text);
  font-size: 14px;
  cursor: pointer;
}

.base-select__option--empty {
  color: var(--color-text-muted);
}

.base-select__option--active {
  background: color-mix(in srgb, var(--color-accent) 10%, var(--color-surface));
}

.base-select__option--selected {
  color: var(--color-accent);
  font-weight: 600;
}
</style>
