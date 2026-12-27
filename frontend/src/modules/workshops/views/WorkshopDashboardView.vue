<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { Inbox, TriangleAlert } from 'lucide-vue-next'
import NoBusinessYet from '@/modules/business/components/NoBusinessYet.vue'
import WorkshopDay from '@/modules/workshops/components/WorkshopDay.vue'
import WorkshopJob from '@/modules/workshops/components/WorkshopJob.vue'
import WorkshopWeek from '@/modules/workshops/components/WorkshopWeek.vue'
import BaseButton from '@/shared/components/BaseButton.vue'
import EmptyState from '@/shared/components/EmptyState.vue'
import LoadingSkeleton from '@/shared/components/LoadingSkeleton.vue'
import { useAsyncData } from '@/shared/composables/useAsyncData'
import { useAuth } from '@/modules/account/composables/useAuth'
import { useAppointments } from '@/modules/notifications/composables/useAppointments'
import { useReloadOnNotification } from '@/modules/notifications/composables/useReloadOnNotification'
import { askConfirm } from '@/shared/composables/useConfirm'
import { useRowAction } from '@/shared/composables/useRowAction'
import { fetchWorkshopBookings } from '@backend/workshops/bookingService'
import { fetchWorkshopOf, leaveWorkshop } from '@backend/workshops/workshopWorkerService'
import { replaceById } from '@/shared/utils/collections'
import { addDays, todayIsoDate } from '@/shared/utils/dates'
import { formatDate } from '@/shared/utils/format'

// Where a workshop's manager answers its bookings, and its workers see them: the week at a glance,
// one day slot by slot, and next to it whatever needs an answer.

const router = useRouter()
const { user } = useAuth()
const { reload: reloadAppointments } = useAppointments()

// Finds the workshop this account manages or works at, then loads the bookings sent to it.
async function loadDashboard() {
  const workshop = await fetchWorkshopOf(user.value.id)
  return { workshop, bookings: workshop ? await fetchWorkshopBookings(workshop.id) : [] }
}

const {
  data: dashboard,
  loading,
  error,
  reload,
} = useAsyncData(loadDashboard, { workshop: null, bookings: [] })
useReloadOnNotification(reload)

const isManager = computed(() => dashboard.value.workshop?.managerId === user.value?.id)

const today = todayIsoDate()
const week = Array.from({ length: 7 }, (_, index) => addDays(today, index))
const day = ref(today)

const withStatus = (...statuses) =>
  dashboard.value.bookings.filter((booking) => statuses.includes(booking.status))

const requests = computed(() => withStatus('pending'))
const jobsToday = computed(() => withStatus('confirmed').filter((b) => b.preferredDate === today))
const closed = computed(() => withStatus('completed', 'declined', 'cancelled').reverse())

// The lists under the requests. One with nothing in it is left out.
const otherLists = computed(() =>
  [
    {
      title: 'Overdue',
      hint: 'The day has passed, but these are not marked as completed yet.',
      items: withStatus('confirmed').filter((b) => b.preferredDate < today),
    },
    { title: 'Waiting for the customer', items: withStatus('rescheduled') },
    {
      title: 'After this week',
      items: withStatus('confirmed').filter((b) => b.preferredDate > week.at(-1)),
    },
  ].filter((list) => list.items.length),
)

const todayTitle = new Date(`${today}T00:00:00`).toLocaleDateString('en-MY', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
})

const countOf = (count, noun) => `${count || 'no'} ${noun}${count === 1 ? '' : 's'}`
const summary = computed(
  () =>
    `${dashboard.value.workshop.name} has ${countOf(jobsToday.value.length, 'job')} to do today ` +
    `and ${countOf(requests.value.length, 'new request')}.`,
)

function handleUpdated(booking) {
  dashboard.value.bookings = replaceById(dashboard.value.bookings, booking)
  if (booking.status !== 'completed') reloadAppointments() // the number in the top bar
}

// For a worker.
const { busyId: leavingId, run: runLeave } = useRowAction(() => {
  reloadAppointments() // takes the Dashboard tab out of the top bar
  router.push({ name: 'home' })
})

async function handleLeave() {
  const { workshop } = dashboard.value
  const confirmed = await askConfirm({
    title: `Leave ${workshop.name}?`,
    message: 'You can no longer see its bookings. To come back you need a new invite.',
    confirmLabel: 'Leave',
  })
  if (confirmed) {
    runLeave(workshop, () => leaveWorkshop(user.value.id), `You left ${workshop.name}`)
  }
}
</script>

<template>
  <section>
    <LoadingSkeleton v-if="loading" />
    <EmptyState v-else-if="error" tone="error" :icon="TriangleAlert">
      Could not load the dashboard. Please try again later.
    </EmptyState>
    <NoBusinessYet v-else-if="!dashboard.workshop" noun="workshop" />

    <template v-else>
      <div class="page-header">
        <div>
          <h1>{{ todayTitle }}</h1>
          <p class="page-subtitle">{{ summary }}</p>
        </div>
        <div class="button-row">
          <BaseButton v-if="isManager" :to="{ name: 'edit-workshop' }" variant="ghost">
            Edit your page
          </BaseButton>
          <BaseButton
            :to="{ name: 'workshop-detail', params: { id: dashboard.workshop.id } }"
            variant="ghost"
          >
            View page
          </BaseButton>
          <BaseButton
            v-if="!isManager"
            variant="ghost"
            :loading="leavingId !== null"
            @click="handleLeave"
          >
            Leave workshop
          </BaseButton>
        </div>
      </div>

      <p v-if="isManager && !dashboard.workshop.photoPaths.length" class="notice">
        Your page has no photo of your shopfront yet. Customers look for it first, so add one under
        “Edit your page”.
      </p>

      <EmptyState v-if="!dashboard.bookings.length" :icon="Inbox" title="No booking requests yet">
        New requests from customers will appear here.
      </EmptyState>
      <template v-else>
        <div class="dashboard">
          <section class="dashboard__requests">
            <h2 class="section-title">
              {{ isManager ? 'Needs your answer' : 'New requests' }}
              <span v-if="requests.length">{{ requests.length }}</span>
            </h2>
            <p v-if="!requests.length" class="form-hint">No new requests right now.</p>
            <WorkshopJob
              v-for="booking in requests"
              :key="booking.id"
              class="surface-card dashboard__request"
              :booking="booking"
              :can-answer="isManager"
              show-date
              @updated="handleUpdated"
            />
          </section>

          <WorkshopWeek
            v-model="day"
            class="dashboard__week"
            :days="week"
            :bookings="dashboard.bookings"
          />

          <section class="dashboard__day">
            <h2 class="section-title">
              {{ day === today ? 'Jobs today' : `Jobs on ${formatDate(day)}` }}
            </h2>
            <WorkshopDay
              :day="day"
              :bookings="dashboard.bookings"
              :can-answer="isManager"
              @updated="handleUpdated"
            />
          </section>

          <div class="dashboard__others">
            <section v-for="list in otherLists" :key="list.title" class="list-group">
              <h2 class="section-title">{{ list.title }}</h2>
              <p v-if="list.hint" class="form-hint">{{ list.hint }}</p>
              <WorkshopJob
                v-for="booking in list.items"
                :key="booking.id"
                class="dashboard__row"
                :booking="booking"
                :can-answer="isManager"
                show-date
                @updated="handleUpdated"
              />
            </section>
          </div>
        </div>

        <details v-if="closed.length" class="dashboard__closed">
          <summary>Done and closed ({{ closed.length }})</summary>
          <div class="card-grid">
            <WorkshopJob
              v-for="booking in closed"
              :key="booking.id"
              class="dashboard__row"
              :booking="booking"
              show-date
            />
          </div>
        </details>
      </template>
    </template>
  </section>
</template>

<style scoped>
/* The week across the top; under it the chosen day on the left, what needs attention on the right.
   On smaller screens the requests come first, then the week and the day. */
.dashboard {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(340px, 400px);
  grid-template-areas:
    'week week'
    'day requests'
    'day others';
  grid-template-rows: auto auto 1fr;
  column-gap: clamp(var(--space-6), 4vw, 56px);
  margin-top: var(--space-4);
}

.dashboard__requests {
  grid-area: requests;
}

.dashboard__week {
  grid-area: week;
}

.dashboard__day {
  grid-area: day;
}

.dashboard__others {
  grid-area: others;
}

.dashboard__requests,
.dashboard__day {
  margin-top: var(--space-8);
}

.dashboard .section-title {
  margin-bottom: var(--space-4);
  font-size: 22px;
}

.dashboard__requests .section-title span {
  color: var(--color-accent);
}

.dashboard__request {
  padding: var(--space-4);
  border-color: var(--color-text);
}

.dashboard__request + .dashboard__request {
  margin-top: var(--space-3);
}

.dashboard__row {
  align-content: start;
  padding: var(--space-4) 0;
  border-top: 1px solid var(--color-border);
}

.dashboard__closed {
  margin-top: var(--space-8);
  padding-top: var(--space-4);
  border-top: 1px solid var(--color-border);
}

.dashboard__closed .card-grid {
  row-gap: 0;
  margin-top: var(--space-4);
}

@media (max-width: 960px) {
  .dashboard {
    grid-template-columns: minmax(0, 1fr);
    grid-template-areas: 'requests' 'week' 'day' 'others';
    grid-template-rows: none;
  }

  .dashboard__requests {
    margin: 0 0 var(--space-8);
  }
}
</style>
