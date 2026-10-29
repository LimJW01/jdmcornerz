<script setup>
import { computed, ref, useId } from 'vue'
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-vue-next'
import { useFloatingPanel } from '@/composables/useFloatingPanel'
import { addDays, todayIsoDate, toIsoDate } from '@/utils/dates'
import { formatDate } from '@/utils/format'

// A date field that opens a calendar in the site's own colours and light/dark theme
// (the browser's built-in date picker cannot be restyled).
// The chosen date is shared with the parent via v-model, as "YYYY-MM-DD" ('' when empty).
//
//   label     placeholder text, e.g. "Choose date"
//   min, max  the earliest / latest date that can be picked, as "YYYY-MM-DD"
//   required  the surrounding form will not submit until a date is chosen
//             (when not required, the calendar has a "Clear" button)
//
// Keyboard: Enter / Space / arrow keys open it, arrows move by a day or a week,
// Page Up / Page Down change the month, Enter picks, Escape closes.
const props = defineProps({
  label: { type: String, default: 'Choose date' },
  min: { type: String, default: '' },
  max: { type: String, default: '' },
  required: { type: Boolean, default: false },
})

const selected = defineModel({ type: String, default: '' })

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']
const KEY_STEPS = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }

const uid = useId()
const today = todayIsoDate()

const trigger = ref(null)
const panel = ref(null)
const { open, panelStyle, openPanel, closePanel } = useFloatingPanel(trigger, panel, {
  panelHeight: 380,
  minWidth: 300,
})

// The highlighted day (moved with the arrow keys). The calendar shows its month.
const activeDate = ref(today)

const shownMonth = computed(() => new Date(`${activeDate.value.slice(0, 7)}-01T00:00:00`))
const monthTitle = computed(() =>
  shownMonth.value.toLocaleDateString('en-MY', { month: 'long', year: 'numeric' }),
)

function isAllowed(isoDate) {
  return (!props.min || isoDate >= props.min) && (!props.max || isoDate <= props.max)
}

// Six full weeks, Monday first, including the last days of the month before and the
// first days of the month after.
const days = computed(() => {
  const first = shownMonth.value
  const daysBeforeFirst = (first.getDay() + 6) % 7
  const start = toIsoDate(new Date(first.getFullYear(), first.getMonth(), 1 - daysBeforeFirst))
  return Array.from({ length: 42 }, (_, index) => {
    const isoDate = addDays(start, index)
    return {
      isoDate,
      dayOfMonth: Number(isoDate.slice(8)),
      outsideMonth: isoDate.slice(0, 7) !== activeDate.value.slice(0, 7),
      disabled: !isAllowed(isoDate),
    }
  })
})

function changeMonth(step) {
  const month = shownMonth.value
  activeDate.value = toIsoDate(new Date(month.getFullYear(), month.getMonth() + step, 1))
}

function openCalendar() {
  if (selected.value) activeDate.value = selected.value
  else if (props.min && today < props.min) activeDate.value = props.min
  else if (props.max && today > props.max) activeDate.value = props.max
  else activeDate.value = today
  openPanel()
}

function choose(isoDate) {
  if (!isAllowed(isoDate)) return
  selected.value = isoDate
  closePanel(true)
}

function clear() {
  selected.value = ''
  closePanel(true)
}

function handleKeydown(event) {
  if (event.key in KEY_STEPS) {
    event.preventDefault()
    if (!open.value) openCalendar()
    else activeDate.value = addDays(activeDate.value, KEY_STEPS[event.key])
    return
  }
  switch (event.key) {
    case 'PageUp':
    case 'PageDown':
      if (open.value) {
        event.preventDefault()
        changeMonth(event.key === 'PageDown' ? 1 : -1)
      }
      break
    case 'Enter':
    case ' ':
      event.preventDefault()
      if (!open.value) openCalendar()
      else choose(activeDate.value)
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
  }
}
</script>

<template>
  <div class="picker" :class="{ 'picker--open': open }">
    <button
      ref="trigger"
      type="button"
      class="picker__trigger"
      aria-haspopup="dialog"
      :aria-expanded="open"
      :aria-controls="`${uid}-calendar`"
      :aria-label="selected ? `${label}: ${formatDate(selected)}` : label"
      @click="open ? closePanel() : openCalendar()"
      @keydown="handleKeydown"
    >
      <span class="picker__value" :class="{ 'picker__value--placeholder': !selected }">
        {{ selected ? formatDate(selected) : label }}
      </span>
      <CalendarDays :size="17" class="picker__icon" />
    </button>

    <!-- Invisible field so a "required" date takes part in the form's normal checks. -->
    <input
      v-if="required"
      class="picker__validator"
      tabindex="-1"
      aria-hidden="true"
      :value="selected"
      required
      @invalid="trigger?.focus()"
    />

    <Teleport to="body">
      <!-- mousedown.prevent keeps the keyboard focus on the field while clicking in the calendar -->
      <div
        v-if="open"
        :id="`${uid}-calendar`"
        ref="panel"
        class="picker-panel calendar"
        role="dialog"
        :aria-label="`Choose a date: ${monthTitle}`"
        :style="panelStyle"
        @mousedown.prevent
      >
        <div class="calendar__header">
          <button
            type="button"
            class="calendar__nav"
            aria-label="Previous month"
            @click="changeMonth(-1)"
          >
            <ChevronLeft :size="18" />
          </button>
          <strong>{{ monthTitle }}</strong>
          <button
            type="button"
            class="calendar__nav"
            aria-label="Next month"
            @click="changeMonth(1)"
          >
            <ChevronRight :size="18" />
          </button>
        </div>

        <div class="calendar__grid">
          <span v-for="weekday in WEEKDAYS" :key="weekday" class="calendar__weekday">
            {{ weekday }}
          </span>
          <button
            v-for="day in days"
            :key="day.isoDate"
            type="button"
            class="calendar__day"
            :class="{
              'calendar__day--outside': day.outsideMonth,
              'calendar__day--today': day.isoDate === today,
              'calendar__day--active': day.isoDate === activeDate,
              'calendar__day--selected': day.isoDate === selected,
            }"
            :disabled="day.disabled"
            :aria-label="formatDate(day.isoDate)"
            :aria-pressed="day.isoDate === selected"
            @click="choose(day.isoDate)"
          >
            {{ day.dayOfMonth }}
          </button>
        </div>

        <div class="calendar__footer">
          <button
            type="button"
            class="calendar__link"
            :disabled="!isAllowed(today)"
            @click="choose(today)"
          >
            Today
          </button>
          <button v-if="!required && selected" type="button" class="calendar__link" @click="clear">
            Clear
          </button>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.calendar {
  padding: 12px;
}

.calendar__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--space-2);
  font-family: var(--font-heading);
  font-size: 15px;
  color: var(--color-text);
}

.calendar__nav,
.calendar__day,
.calendar__link {
  border: 0;
  background: none;
  font-family: inherit;
  cursor: pointer;
}

.calendar__nav {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: var(--radius-sm);
  color: var(--color-text-muted);
}

.calendar__nav:hover {
  background: var(--color-accent-soft);
  color: var(--color-accent);
}

.calendar__grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 2px;
}

.calendar__weekday {
  padding: 4px 0;
  text-align: center;
  font-size: 12px;
  font-weight: 600;
  color: var(--color-text-muted);
}

.calendar__day {
  height: 36px;
  border-radius: 9px;
  color: var(--color-text);
  font-size: 14px;
}

.calendar__day:hover:not(:disabled),
.calendar__day--active {
  background: color-mix(in srgb, var(--color-accent) 12%, var(--color-surface));
}

.calendar__day--outside {
  color: var(--color-text-muted);
  opacity: 0.6;
}

.calendar__day--today {
  box-shadow: inset 0 0 0 1px var(--color-accent);
  font-weight: 700;
}

.calendar__day--selected,
.calendar__day--selected:hover:not(:disabled) {
  background: var(--gradient-brand);
  color: #fff;
  font-weight: 700;
  opacity: 1;
}

.calendar__day:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.calendar__footer {
  display: flex;
  justify-content: space-between;
  margin-top: var(--space-2);
  padding-top: var(--space-2);
  border-top: 1px solid var(--color-border);
}

.calendar__link {
  padding: 6px 8px;
  border-radius: var(--radius-sm);
  color: var(--color-accent);
  font-size: 13px;
  font-weight: 600;
}

.calendar__link:hover:not(:disabled) {
  background: var(--color-accent-soft);
}

.calendar__link:disabled {
  color: var(--color-text-muted);
  cursor: not-allowed;
}
</style>
