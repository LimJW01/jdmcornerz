<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { ArrowRight, CalendarCheck, CalendarX } from 'lucide-vue-next'
import StatusBadge from '@/shared/components/StatusBadge.vue'
import { useAppointments } from '@/modules/notifications/composables/useAppointments'
import { useDropdown } from '@/shared/composables/useDropdown'
import { BOOKING_STATUS } from '@/modules/workshops/constants/bookings'
import { SERVICE_APPOINTMENT_STATUS } from '@/modules/carServices/constants/carServices'
import { RENTAL_BOOKING_STATUS } from '@/modules/rentals/constants/rentals'
import { formatTimeOfDay } from '@/shared/utils/format'

// The calendar button in the top bar: a quick look at appointments from any page, without going
// through the menu. Workshops and service vendors see the requests sent to them, owners the rental
// requests for their cars, and everyone their own bookings, rental trips and car service
// appointments. The count is what needs an answer. Pressing B opens it too.

const SHOWN_PER_SECTION = 4
const SHORTCUT_KEY = 'b'

const root = ref(null)
const { open } = useDropdown(root)
const {
  workshop,
  myUpcoming,
  workshopQueue,
  rentalQueue,
  upcomingTrips,
  upcomingServices,
  vendor,
  vendorQueue,
  needsAction,
  reload,
} = useAppointments()

const badgeText = computed(() => (needsAction.value > 9 ? '9+' : String(needsAction.value)))
const buttonLabel = computed(() =>
  needsAction.value ? `Appointments, ${needsAction.value} to answer` : 'Appointments',
)

// Always show the latest when opened.
watch(open, (isOpen) => {
  if (isOpen) reload()
})

// A calendar date ("2026-11-06") or a timestamp, split for the small tear-off date.
function dayParts(value) {
  const date = value.length === 10 ? new Date(`${value}T00:00:00`) : new Date(value)
  return {
    day: date.getDate(),
    month: date.toLocaleDateString('en-MY', { month: 'short' }).toUpperCase(),
    weekday: date.toLocaleDateString('en-MY', { weekday: 'short' }),
    time: date.toLocaleTimeString('en-MY', { hour: 'numeric', minute: '2-digit' }),
  }
}

// Workshop bookings: a suggested new time counts once the workshop has proposed it.
function serviceRow(booking, title, to) {
  const rescheduled = booking.status === 'rescheduled'
  const date = rescheduled ? booking.proposedDate : booking.preferredDate
  const time = rescheduled ? booking.proposedTime : booking.preferredTime
  return {
    id: booking.id,
    to,
    date,
    title,
    details: `${booking.carName} · ${dayParts(date).weekday}, ${formatTimeOfDay(time)}`,
    status: BOOKING_STATUS[booking.status],
  }
}

function rentalRow(booking, title, to) {
  const { weekday, time } = dayParts(booking.pickupAt)
  return {
    id: booking.id,
    to,
    date: booking.pickupAt,
    title,
    details: `${weekday}, ${time} · ${booking.days} ${booking.days === 1 ? 'day' : 'days'}`,
    status: RENTAL_BOOKING_STATUS[booking.status],
  }
}

function serviceVisitRow(appointment, title, to) {
  const { weekday, time } = dayParts(appointment.appointmentAt)
  return {
    id: appointment.id,
    to,
    date: appointment.appointmentAt,
    title,
    details: `${weekday}, ${time} · ${appointment.plateNumber}`,
    status: SERVICE_APPOINTMENT_STATUS[appointment.status],
  }
}

const DASHBOARD = { name: 'workshop-dashboard' }
const SERVICE_DASHBOARD = { name: 'service-dashboard' }
const MY_BOOKINGS = { name: 'my-bookings' }
const RENTAL_REQUESTS = { name: 'my-rentals', query: { tab: 'requests' } }
const RENTAL_TRIPS = { name: 'my-rentals', query: { tab: 'trips' } }

// The sections of the menu. The workshop and service sections show for whoever runs one, the rental
// ones when they have something; "My bookings" always shows, with a way to find a workshop when it
// is empty.
const NO_REQUESTS = 'No requests waiting. New ones appear here straight away.'
const sections = computed(() =>
  [
    workshop.value && {
      key: 'workshop',
      title: workshop.value.name,
      link: DASHBOARD,
      linkLabel: 'Dashboard',
      empty: NO_REQUESTS,
      rows: workshopQueue.value.map((b) => ({
        ...serviceRow(b, b.customerName, DASHBOARD),
        highlighted: b.status === 'pending',
      })),
    },
    vendor.value && {
      key: 'service',
      title: vendor.value.name,
      link: SERVICE_DASHBOARD,
      linkLabel: 'Dashboard',
      empty: NO_REQUESTS,
      rows: vendorQueue.value.map((a) => ({
        ...serviceVisitRow(a, a.customerName, SERVICE_DASHBOARD),
        highlighted: a.status === 'pending',
      })),
    },
    rentalQueue.value.length && {
      key: 'rental-requests',
      title: 'Rental requests',
      link: RENTAL_REQUESTS,
      linkLabel: 'Answer',
      rows: rentalQueue.value.map((b) => ({
        ...rentalRow(b, `${b.renterName} · ${b.car.title}`, RENTAL_REQUESTS),
        highlighted: b.status === 'pending',
      })),
    },
    upcomingTrips.value.length && {
      key: 'rental-trips',
      title: 'My rental trips',
      link: RENTAL_TRIPS,
      linkLabel: 'View all',
      rows: upcomingTrips.value.map((b) =>
        rentalRow(b, b.car?.title ?? 'Rental car', RENTAL_TRIPS),
      ),
    },
    upcomingServices.value.length && {
      key: 'car-services',
      title: 'Car services',
      link: MY_BOOKINGS,
      linkLabel: 'View all',
      rows: upcomingServices.value.map((a) =>
        serviceVisitRow(a, a.vendor?.name ?? 'Car service', MY_BOOKINGS),
      ),
    },
    {
      key: 'mine',
      title: 'My bookings',
      link: MY_BOOKINGS,
      linkLabel: 'View all',
      findWorkshop: true,
      rows: myUpcoming.value.map((b) => ({
        ...serviceRow(b, b.workshop?.name, MY_BOOKINGS),
        highlighted: b.status === 'rescheduled',
      })),
    },
  ].filter(Boolean),
)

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
        <template v-for="section in sections" :key="section.key">
          <div class="top-bar-panel__section">
            {{ section.title }}
            <RouterLink :to="section.link" class="top-bar-panel__action" @click="open = false">
              {{ section.linkLabel }} <ArrowRight :size="14" />
            </RouterLink>
          </div>

          <RouterLink
            v-for="row in section.rows.slice(0, SHOWN_PER_SECTION)"
            :key="`${section.key}-${row.id}`"
            :to="row.to"
            class="top-bar-item"
            :class="{ 'top-bar-item--unread': row.highlighted }"
            @click="open = false"
          >
            <span class="appointments-shortcut__date">
              <small>{{ dayParts(row.date).month }}</small>
              <strong>{{ dayParts(row.date).day }}</strong>
            </span>
            <span class="top-bar-item__text">
              <strong>{{ row.title }}</strong>
              <small>{{ row.details }}</small>
            </span>
            <StatusBadge v-bind="row.status" />
          </RouterLink>

          <div v-if="!section.rows.length" class="appointments-shortcut__none">
            <template v-if="section.findWorkshop">
              <CalendarX :size="16" />
              No upcoming bookings.
              <RouterLink :to="{ name: 'workshops' }" @click="open = false">
                Find a workshop
              </RouterLink>
            </template>
            <template v-else>{{ section.empty }}</template>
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
  background: var(--color-action);
  color: var(--color-on-action);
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
