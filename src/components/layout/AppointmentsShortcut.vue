<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { ArrowRight, CalendarCheck, CalendarX } from 'lucide-vue-next'
import StatusBadge from '@/components/common/StatusBadge.vue'
import { useAppointments } from '@/composables/useAppointments'
import { useDropdown } from '@/composables/useDropdown'
import { BOOKING_STATUS, slotLabel } from '@/constants/bookings'

// The calendar button in the top bar: a quick look at appointments from any page, without going
// through the menu. Mechanics see the requests sent to their workshop; everyone sees their own
// upcoming bookings. The count is what needs an answer. Pressing B opens it too.

const SHOWN_PER_SECTION = 4
const SHORTCUT_KEY = 'b'

const root = ref(null)
const { open } = useDropdown(root)
const { workshop, myUpcoming, workshopQueue, needsAction, loading, reload } = useAppointments()

const hasAny = computed(() => myUpcoming.value.length || workshopQueue.value.length)
const badgeText = computed(() => (needsAction.value > 9 ? '9+' : String(needsAction.value)))
const buttonLabel = computed(() =>
  needsAction.value ? `Appointments, ${needsAction.value} to answer` : 'Appointments',
)

// Always show the latest when opened.
watch(open, (isOpen) => {
  if (isOpen) reload()
})

// The day a booking is for: a suggested new time counts once the workshop has proposed it.
function bookingDate(booking) {
  return booking.status === 'rescheduled' ? booking.proposedDate : booking.preferredDate
}

function dayParts(isoDate) {
  const date = new Date(`${isoDate}T00:00:00`)
  return {
    day: date.getDate(),
    month: date.toLocaleDateString('en-MY', { month: 'short' }).toUpperCase(),
    weekday: date.toLocaleDateString('en-MY', { weekday: 'short' }),
  }
}

function whenText(booking) {
  const slot = booking.status === 'rescheduled' ? booking.proposedSlot : booking.preferredSlot
  return `${dayParts(bookingDate(booking)).weekday}, ${slotLabel(slot).toLowerCase()}`
}

// ---------- Keyboard shortcut ----------
function isTyping(target) {
  return target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
}

function handleShortcut(event) {
  if (event.key.toLowerCase() !== SHORTCUT_KEY) return
  if (event.ctrlKey || event.metaKey || event.altKey || isTyping(event.target)) return
  event.preventDefault()
  open.value = !open.value
}

onMounted(() => document.addEventListener('keydown', handleShortcut))
onBeforeUnmount(() => document.removeEventListener('keydown', handleShortcut))
</script>

<template>
  <div ref="root" class="top-bar-menu appointments-shortcut">
    <button
      type="button"
      class="top-bar-button"
      :class="{ 'top-bar-button--open': open }"
      :aria-label="buttonLabel"
      :aria-expanded="open"
      aria-haspopup="dialog"
      aria-keyshortcuts="B"
      title="Appointments (press B)"
      @click="open = !open"
    >
      <CalendarCheck :size="19" />
      <span v-if="needsAction" class="top-bar-badge">{{ badgeText }}</span>
    </button>

    <div v-if="open" class="top-bar-panel" role="dialog" aria-label="Appointments">
      <div class="top-bar-panel__head">
        <h2>
          Appointments
          <span v-if="needsAction" class="top-bar-panel__count">{{ needsAction }} to answer</span>
        </h2>
        <span class="appointments-shortcut__key" title="Press B on any page to open this">
          <kbd>B</kbd>
        </span>
      </div>

      <div class="top-bar-panel__list">
        <template v-if="loading && !hasAny">
          <div v-for="n in 3" :key="n" class="top-bar-skeleton" />
        </template>

        <template v-else>
          <!-- Requests sent to the workshop this person manages -->
          <template v-if="workshop">
            <div class="top-bar-panel__section">
              {{ workshop.name }}
              <RouterLink
                :to="{ name: 'workshop-dashboard' }"
                class="top-bar-panel__action"
                @click="open = false"
              >
                Dashboard <ArrowRight :size="14" />
              </RouterLink>
            </div>
            <RouterLink
              v-for="booking in workshopQueue.slice(0, SHOWN_PER_SECTION)"
              :key="`workshop-${booking.id}`"
              :to="{ name: 'workshop-dashboard' }"
              class="top-bar-item"
              :class="{ 'top-bar-item--unread': booking.status === 'pending' }"
              @click="open = false"
            >
              <span class="appointments-shortcut__date">
                <small>{{ dayParts(bookingDate(booking)).month }}</small>
                <strong>{{ dayParts(bookingDate(booking)).day }}</strong>
              </span>
              <span class="top-bar-item__text">
                <strong>{{ booking.customerName }}</strong>
                <small>{{ booking.carName }} · {{ whenText(booking) }}</small>
              </span>
              <StatusBadge v-bind="BOOKING_STATUS[booking.status]" />
            </RouterLink>
            <p v-if="!workshopQueue.length" class="appointments-shortcut__none">
              No requests waiting. New ones appear here straight away.
            </p>
          </template>

          <!-- This person's own bookings -->
          <div class="top-bar-panel__section">
            My bookings
            <RouterLink
              :to="{ name: 'my-bookings' }"
              class="top-bar-panel__action"
              @click="open = false"
            >
              View all <ArrowRight :size="14" />
            </RouterLink>
          </div>
          <RouterLink
            v-for="booking in myUpcoming.slice(0, SHOWN_PER_SECTION)"
            :key="`mine-${booking.id}`"
            :to="{ name: 'my-bookings' }"
            class="top-bar-item"
            :class="{ 'top-bar-item--unread': booking.status === 'rescheduled' }"
            @click="open = false"
          >
            <span class="appointments-shortcut__date">
              <small>{{ dayParts(bookingDate(booking)).month }}</small>
              <strong>{{ dayParts(bookingDate(booking)).day }}</strong>
            </span>
            <span class="top-bar-item__text">
              <strong>{{ booking.workshop?.name }}</strong>
              <small>{{ booking.carName }} · {{ whenText(booking) }}</small>
            </span>
            <StatusBadge v-bind="BOOKING_STATUS[booking.status]" />
          </RouterLink>
          <div v-if="!myUpcoming.length" class="appointments-shortcut__none">
            <CalendarX :size="16" />
            No upcoming bookings.
            <RouterLink :to="{ name: 'workshops' }" @click="open = false">
              Find a workshop
            </RouterLink>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* The shared look of the button and its menu is in base.css ("Top bar menus"). */

/* This button sits further left than the bell, so its menu reaches further right. */
@media (min-width: 901px) {
  .appointments-shortcut .top-bar-panel {
    right: -96px;
  }
}

.appointments-shortcut__key kbd {
  padding: 2px 7px;
  border: 1px solid var(--color-border);
  border-bottom-width: 2px;
  border-radius: var(--radius-sm);
  background: var(--color-surface-alt);
  color: var(--color-text-muted);
  font-family: inherit;
  font-size: 12px;
  font-weight: 700;
}

/* A small tear-off calendar date on each appointment */
.appointments-shortcut__date {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 40px;
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  line-height: 1.1;
}

.appointments-shortcut__date small {
  width: 100%;
  padding: 2px 0;
  background: var(--gradient-brand);
  color: #fff;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.06em;
  text-align: center;
}

.appointments-shortcut__date strong {
  padding: 3px 0 4px;
  font-family: var(--font-heading);
  font-size: 17px;
}

.appointments-shortcut .top-bar-item {
  align-items: center;
  padding-right: 10px;
}

.appointments-shortcut .top-bar-item__text {
  flex: 1;
}

.appointments-shortcut__none {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin: 4px 10px 10px;
  color: var(--color-text-muted);
  font-size: 13px;
}

.appointments-shortcut__none a {
  color: var(--color-accent);
  font-weight: 600;
}
</style>
