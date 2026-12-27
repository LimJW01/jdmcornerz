<script setup>
import { computed, nextTick, ref, useId } from 'vue'
import { Clock } from 'lucide-vue-next'
import { useFloatingPanel } from '@/shared/composables/useFloatingPanel'
import { toTimeOfDay } from '@/shared/utils/dates'
import { formatTimeOfDay } from '@/shared/utils/format'
import { t, translatable } from '@/shared/composables/useLanguage'

// A time field that opens a pop-up with three scrolling columns (hour, minute, am / pm),
// in the site's own colours and light/dark theme (the browser's built-in time picker cannot be
// restyled). Any minute can be picked.
// The chosen time is shared with the parent via v-model, as 24-hour "HH:mm" ("21:05"), '' when empty.
//
//   label     placeholder text, e.g. "Choose time"
//   required  the surrounding form will not submit until a time is chosen
//
// Keyboard: Enter / Space open and close it, arrow up / down move the time by one minute,
// Escape closes.
defineProps({
  label: { type: String, default: () => t('Choose time') },
  required: { type: Boolean, default: false },
})

const selected = defineModel({ type: String, default: '' })

const HOURS = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
const MINUTES = Array.from({ length: 60 }, (_, minute) => minute)
const PERIODS = [translatable('am'), translatable('pm')]
const MINUTES_PER_DAY = 24 * 60

const pad = (number) => String(number).padStart(2, '0')

const uid = useId()
const trigger = ref(null)
const panel = ref(null)
const { open, panelStyle, openPanel, closePanel } = useFloatingPanel(trigger, panel, {
  panelHeight: 340,
  minWidth: 260,
})

// "21:05" split into what the three columns show: { hour: 9, minute: 5, period: 'pm' }.
function splitTime(time) {
  const [hours, minutes] = time.split(':').map(Number)
  return { hour: hours % 12 || 12, minute: minutes, period: hours < 12 ? 'am' : 'pm' }
}

function joinTime({ hour, minute, period }) {
  return `${pad((hour % 12) + (period === 'pm' ? 12 : 0))}:${pad(minute)}`
}

const parts = computed(() => (selected.value ? splitTime(selected.value) : null))

// Centres the chosen hour, minute and am / pm in their columns.
async function scrollToSelected() {
  await nextTick()
  panel.value?.querySelectorAll('.picker-option--selected').forEach((option) => {
    const column = option.parentElement
    column.scrollTop = option.offsetTop - (column.clientHeight - option.offsetHeight) / 2
  })
}

// Changes one column. The other columns keep their value, or start from the current time.
function setPart(change) {
  const current = parts.value ?? splitTime(toTimeOfDay(new Date()))
  selected.value = joinTime({ ...current, ...change })
}

function setToNow() {
  selected.value = toTimeOfDay(new Date())
  scrollToSelected()
}

function moveMinutes(step) {
  const [hours, minutes] = (selected.value || toTimeOfDay(new Date())).split(':').map(Number)
  const total = (hours * 60 + minutes + step + MINUTES_PER_DAY) % MINUTES_PER_DAY
  selected.value = `${pad(Math.floor(total / 60))}:${pad(total % 60)}`
  if (open.value) scrollToSelected()
}

function openTimePicker() {
  openPanel()
  scrollToSelected()
}

function handleKeydown(event) {
  switch (event.key) {
    case 'ArrowUp':
    case 'ArrowDown':
      event.preventDefault()
      moveMinutes(event.key === 'ArrowUp' ? 1 : -1)
      break
    case 'Enter':
    case ' ':
      event.preventDefault()
      if (open.value) closePanel(true)
      else openTimePicker()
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
      :aria-controls="`${uid}-time`"
      :aria-label="selected ? `${label}: ${formatTimeOfDay(selected)}` : label"
      @click="open ? closePanel() : openTimePicker()"
      @keydown="handleKeydown"
    >
      <span class="picker__value" :class="{ 'picker__value--placeholder': !selected }">
        {{ selected ? formatTimeOfDay(selected) : label }}
      </span>
      <Clock :size="17" class="picker__icon" />
    </button>

    <!-- Invisible field so a "required" time takes part in the form's normal checks. -->
    <input
      v-if="required"
      class="validator-input"
      tabindex="-1"
      aria-hidden="true"
      :value="selected"
      required
    />

    <Teleport to="body">
      <!-- mousedown.prevent keeps the keyboard focus on the field while clicking in the pop-up -->
      <div
        v-if="open"
        :id="`${uid}-time`"
        ref="panel"
        class="picker-panel time-picker"
        role="dialog"
        :aria-label="label"
        :style="panelStyle"
        @mousedown.prevent
      >
        <p class="time-picker__preview" aria-live="polite">
          {{ selected ? formatTimeOfDay(selected) : '--:--' }}
        </p>

        <div class="time-picker__columns">
          <div class="time-picker__column" role="group" :aria-label="t('Hour')">
            <button
              v-for="hour in HOURS"
              :key="hour"
              type="button"
              class="picker-option"
              :class="{ 'picker-option--selected': parts?.hour === hour }"
              :aria-pressed="parts?.hour === hour"
              @click="setPart({ hour })"
            >
              {{ hour }}
            </button>
          </div>
          <div class="time-picker__column" role="group" :aria-label="t('Minute')">
            <button
              v-for="minute in MINUTES"
              :key="minute"
              type="button"
              class="picker-option"
              :class="{ 'picker-option--selected': parts?.minute === minute }"
              :aria-pressed="parts?.minute === minute"
              @click="setPart({ minute })"
            >
              {{ pad(minute) }}
            </button>
          </div>
          <div
            class="time-picker__column time-picker__column--period"
            role="group"
            :aria-label="t('am or pm')"
          >
            <button
              v-for="period in PERIODS"
              :key="period"
              type="button"
              class="picker-option"
              :class="{ 'picker-option--selected': parts?.period === period }"
              :aria-pressed="parts?.period === period"
              @click="setPart({ period })"
            >
              {{ t(period) }}
            </button>
          </div>
        </div>

        <div class="picker-panel__footer">
          <button type="button" class="picker-panel__action" @click="setToNow">
            {{ t('Now') }}
          </button>
          <button type="button" class="picker-panel__action" @click="closePanel(true)">
            {{ t('Done') }}
          </button>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.time-picker {
  padding: 12px;
}

.time-picker__preview {
  margin: 0 0 var(--space-2);
  text-align: center;
  font-family: var(--font-display);
  font-size: 22px;
  color: var(--color-text);
}

.time-picker__columns {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--space-2);
}

/* Each column scrolls on its own, without a scrollbar; the top and bottom edges fade out to show
   there is more. position: relative lets scrollToSelected measure the options. */
.time-picker__column {
  position: relative;
  display: grid;
  align-content: start;
  gap: 2px;
  height: 200px;
  padding: 24px 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-width: none;
  mask-image: linear-gradient(transparent, #000 18%, #000 82%, transparent);
}

/* am / pm: only two choices, so they sit in the middle and do not need to scroll */
.time-picker__column--period {
  align-content: center;
  mask-image: none;
}
</style>
