<script setup>
import { computed, nextTick, ref, useId } from 'vue'
import { Check, ChevronDown } from 'lucide-vue-next'
import { useFloatingPanel } from '@/shared/composables/useFloatingPanel'

// A styled dropdown that replaces the browser's built-in one (which cannot be restyled).
// The chosen value is shared with the parent via v-model.
//
//   label       placeholder text, e.g. "All brands" or "Choose brand"
//   options     a list of strings, or of { value, label } objects. Choices can be grouped under
//               a small heading with { group: 'Japan', options: [...] } (e.g. brands by country)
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

const selected = defineModel({ type: [String, Number], default: '' })

const uid = useId()

function toItem(option, group = '') {
  return typeof option === 'string' ? { value: option, label: option, group } : { ...option, group }
}

// Every choice as { value, label, group }, in order. (Headings are drawn where the group changes.)
const items = computed(() => {
  const list = props.options.flatMap((option) =>
    option.group ? option.options.map((choice) => toItem(choice, option.group)) : [toItem(option)],
  )
  return props.allowEmpty ? [toItem({ value: '', label: props.label }), ...list] : list
})

// How many choices each group has, shown as a small count on its heading.
const groupSizes = computed(() =>
  Object.fromEntries(
    props.options
      .filter((option) => option.group)
      .map((option) => [option.group, option.options.length]),
  ),
)

const current = computed(() => items.value.find((item) => item.value === selected.value) ?? null)
const showsPlaceholder = computed(() => !current.value || current.value.value === '')

const activeIndex = ref(-1)
const trigger = ref(null)
const panel = ref(null)
const { open, panelStyle, openPanel, closePanel } = useFloatingPanel(trigger, panel, {
  panelHeight: 260,
})

function scrollActiveIntoView() {
  panel.value
    ?.querySelector(`[data-index="${activeIndex.value}"]`)
    ?.scrollIntoView({ block: 'nearest' })
}

async function openList() {
  if (open.value) return
  openPanel()
  activeIndex.value = Math.max(
    0,
    items.value.findIndex((item) => item.value === selected.value),
  )
  await nextTick()
  scrollActiveIntoView()
}

function choose(item) {
  selected.value = item.value
  closePanel(true)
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
        closePanel(true)
      }
      break
    case 'Tab':
      closePanel()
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
</script>

<template>
  <div class="picker" :class="{ 'picker--open': open }">
    <button
      ref="trigger"
      type="button"
      class="picker__trigger"
      role="combobox"
      aria-haspopup="listbox"
      :aria-expanded="open"
      :aria-controls="`${uid}-list`"
      :aria-label="current && current.value !== '' ? `${label}: ${current.label}` : label"
      :aria-activedescendant="open && activeIndex >= 0 ? `${uid}-opt-${activeIndex}` : undefined"
      @click="open ? closePanel() : openList()"
      @keydown="handleKeydown"
    >
      <span class="picker__value" :class="{ 'picker__value--placeholder': showsPlaceholder }">
        {{ current ? current.label : label }}
      </span>
      <ChevronDown :size="17" class="picker__icon base-select__chevron" />
    </button>

    <!-- Invisible field so a "required" dropdown takes part in the form's normal checks. -->
    <input
      v-if="required"
      class="validator-input"
      tabindex="-1"
      aria-hidden="true"
      :value="selected"
      required
    />

    <Teleport to="body">
      <ul
        v-if="open"
        :id="`${uid}-list`"
        ref="panel"
        class="picker-panel base-select__list"
        role="listbox"
        :style="panelStyle"
      >
        <template v-for="(item, index) in items" :key="item.value">
          <li
            v-if="item.group && item.group !== items[index - 1]?.group"
            class="base-select__group"
            role="presentation"
          >
            <span>{{ item.group }}</span>
            <span class="base-select__group-count">{{ groupSizes[item.group] }}</span>
          </li>
          <li
            :id="`${uid}-opt-${index}`"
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
        </template>
      </ul>
    </Teleport>
  </div>
</template>

<style scoped>
.base-select__chevron {
  transition: transform 0.2s;
}

.picker--open .base-select__chevron {
  transform: rotate(180deg);
}

.base-select__list {
  max-height: 280px;
  overflow-y: auto;
  list-style: none;
  scrollbar-width: thin;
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

/* A group heading, e.g. "Japan" above Toyota, Nissan, Honda...: a tinted band with an accent bar
   and the number of choices, which stays at the top while its group scrolls past. */
.base-select__group {
  position: sticky;
  top: -6px;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 8px -6px 4px;
  padding: 9px 14px 9px 16px;
  border-block: 1px solid var(--color-border);
  background: var(--color-surface-alt);
  color: var(--color-text);
  font-size: 11.5px;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.base-select__group::before {
  content: '';
  flex-shrink: 0;
  width: 4px;
  height: 16px;
  border-radius: 2px;
  background: var(--gradient-brand);
}

.base-select__group-count {
  margin-left: auto;
  min-width: 22px;
  padding: 1px 7px;
  border-radius: var(--radius-pill);
  background: var(--color-accent);
  color: #fff;
  font-size: 11px;
  letter-spacing: 0;
  text-align: center;
}

.base-select__option--active {
  background: color-mix(in srgb, var(--color-accent) 10%, var(--color-surface));
}

.base-select__option--selected {
  color: var(--color-accent);
  font-weight: 600;
}
</style>
