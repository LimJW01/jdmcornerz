<script setup>
import { computed } from 'vue'
import { CalendarClock, Flag, Store, TriangleAlert } from 'lucide-vue-next'
import BusinessApplicationCard from '@/modules/admin/components/BusinessApplicationCard.vue'
import CarListingReportCard from '@/modules/admin/components/CarListingReportCard.vue'
import ErrorReportList from '@/modules/admin/components/ErrorReportList.vue'
import ServiceAppointmentActions from '@/modules/carServices/components/ServiceAppointmentActions.vue'
import ServiceAppointmentCard from '@/modules/carServices/components/ServiceAppointmentCard.vue'
import EmptyState from '@/shared/components/EmptyState.vue'
import LoadingSkeleton from '@/shared/components/LoadingSkeleton.vue'
import { askConfirm } from '@/shared/composables/useConfirm'
import { useAsyncData } from '@/shared/composables/useAsyncData'
import { useRowAction } from '@/shared/composables/useRowAction'
import {
  approveBusinessApplication,
  fetchBusinessApplications,
  rejectBusinessApplication,
} from '@backend/business/businessApplicationService'
import {
  deleteCarListing,
  dismissCarListingReport,
  fetchCarListingReports,
} from '@backend/cars/carListingService'
import {
  completeServiceAppointment,
  confirmServiceAppointment,
  declineServiceAppointment,
  fetchAllServiceAppointments,
} from '@backend/carServices/serviceAppointmentService'

// The admin page: approve or reject workshops and dealers, handle scam reports, answer car service
// appointments for vendors without a manager of their own, and read the problem log (errors from
// visitors' devices).
// Only admins can open it; the database also refuses these actions for anyone else.

const {
  data: applications,
  loading: applicationsLoading,
  error: applicationsError,
} = useAsyncData(fetchBusinessApplications)

const {
  data: reports,
  loading: reportsLoading,
  error: reportsError,
} = useAsyncData(fetchCarListingReports)

const {
  data: appointments,
  loading: appointmentsLoading,
  error: appointmentsError,
} = useAsyncData(fetchAllServiceAppointments)

// Still to answer or to do, soonest first (finished ones are not shown here).
const openAppointments = computed(() =>
  appointments.value.filter((a) => ['pending', 'confirmed'].includes(a.status)),
)
const waitingAppointments = computed(
  () => openAppointments.value.filter((a) => a.status === 'pending').length,
)

const { busyId: busyAppointmentId, run: runAppointmentAction } = useRowAction(async () => {
  appointments.value = await fetchAllServiceAppointments()
})

// Waiting applications first, then the decided ones (newest decision first).
const pendingApplications = computed(() => applications.value.filter((a) => a.status === 'pending'))
const decidedApplications = computed(() =>
  applications.value.filter((a) => a.status !== 'pending').reverse(),
)

// After each action, reload that list so the page shows the new state.
const { busyId: busyApplicationId, run: runApplicationAction } = useRowAction(async () => {
  applications.value = await fetchBusinessApplications()
})

const { busyId: busyReportId, run: runReportAction } = useRowAction(async () => {
  reports.value = await fetchCarListingReports()
})

async function handleApprove(application) {
  const confirmed = await askConfirm({
    title: `Approve ${application.businessName}?`,
    message: 'Their business goes live on JDM Cornerz straight away.',
    confirmLabel: 'Approve',
    tone: 'question',
  })
  if (!confirmed) return
  runApplicationAction(
    application,
    () => approveBusinessApplication(application.id),
    `${application.businessName} approved`,
  )
}

async function handleReject(application, reason) {
  const confirmed = await askConfirm({
    title: `Reject ${application.businessName}?`,
    message: 'They will see your note and can apply again.',
    confirmLabel: 'Reject',
  })
  if (!confirmed) return
  runApplicationAction(
    application,
    () => rejectBusinessApplication(application.id, reason),
    `${application.businessName} rejected`,
  )
}

async function handleDeleteCar(report) {
  const confirmed = await askConfirm({
    title: `Remove ${report.car.title}?`,
    message: 'It disappears for everyone. This cannot be undone.',
    confirmLabel: 'Remove listing',
  })
  if (!confirmed) return
  runReportAction(report, () => deleteCarListing(report.car), 'Listing removed')
}
</script>

<template>
  <section class="admin">
    <div>
      <h1>Admin</h1>
      <p class="page-subtitle">
        Approve workshops and dealers, handle reported listings, answer service appointments, and
        check the problem log.
      </p>
    </div>

    <!-- Business applications -->
    <section>
      <h2 class="section-title">
        Business applications
        <span v-if="pendingApplications.length" class="admin__count">
          {{ pendingApplications.length }} waiting
        </span>
      </h2>
      <LoadingSkeleton v-if="applicationsLoading" />
      <EmptyState v-else-if="applicationsError" tone="error" :icon="TriangleAlert">
        Could not load applications. Is this account an admin?
      </EmptyState>
      <template v-else>
        <div v-if="pendingApplications.length" class="card-grid">
          <BusinessApplicationCard
            v-for="application in pendingApplications"
            :key="application.id"
            :application="application"
            :busy="busyApplicationId === application.id"
            @approve="handleApprove(application)"
            @reject="(reason) => handleReject(application, reason)"
          />
        </div>
        <EmptyState v-else :icon="Store" title="Nothing waiting">
          New workshop and dealer applications will appear here.
        </EmptyState>

        <details v-if="decidedApplications.length" class="admin__history">
          <summary>Decided applications ({{ decidedApplications.length }})</summary>
          <div class="card-grid">
            <BusinessApplicationCard
              v-for="application in decidedApplications"
              :key="application.id"
              :application="application"
            />
          </div>
        </details>
      </template>
    </section>

    <!-- Scam / problem reports -->
    <section>
      <h2 class="section-title">
        Reported car listings
        <span v-if="reports.length" class="admin__count">{{ reports.length }} open</span>
      </h2>
      <LoadingSkeleton v-if="reportsLoading" />
      <EmptyState v-else-if="reportsError" tone="error" :icon="TriangleAlert">
        Could not load reports. Is this account an admin?
      </EmptyState>
      <div v-else-if="reports.length" class="card-grid">
        <CarListingReportCard
          v-for="report in reports"
          :key="report.id"
          :report="report"
          :busy="busyReportId === report.id"
          @delete-car="handleDeleteCar(report)"
          @dismiss="
            runReportAction(report, () => dismissCarListingReport(report.id), 'Report dismissed')
          "
        />
      </div>
      <EmptyState v-else :icon="Flag" title="No open reports">
        When a visitor reports a car listing, it will appear here.
      </EmptyState>
    </section>

    <!-- Car service appointments for vendors without a manager of their own -->
    <section>
      <h2 class="section-title">
        Car service appointments
        <span v-if="waitingAppointments" class="admin__count"
          >{{ waitingAppointments }} waiting</span
        >
      </h2>
      <LoadingSkeleton v-if="appointmentsLoading" />
      <EmptyState v-else-if="appointmentsError" tone="error" :icon="TriangleAlert">
        Could not load service appointments. Has their database table been created?
      </EmptyState>
      <div v-else-if="openAppointments.length" class="card-grid">
        <ServiceAppointmentCard
          v-for="appointment in openAppointments"
          :key="appointment.id"
          :appointment="appointment"
          audience="vendor"
        >
          <template #actions>
            <ServiceAppointmentActions
              :appointment="appointment"
              :busy="busyAppointmentId === appointment.id"
              @confirm="
                (note) =>
                  runAppointmentAction(
                    appointment,
                    () => confirmServiceAppointment(appointment.id, note),
                    'Appointment confirmed',
                  )
              "
              @decline="
                (note) =>
                  runAppointmentAction(
                    appointment,
                    () => declineServiceAppointment(appointment.id, note),
                    'Appointment declined',
                  )
              "
              @complete="
                runAppointmentAction(
                  appointment,
                  () => completeServiceAppointment(appointment.id),
                  'Marked as done',
                )
              "
            />
          </template>
        </ServiceAppointmentCard>
      </div>
      <EmptyState v-else :icon="CalendarClock" title="No open appointments">
        When a member books a tow, road tax, insurance, an inspection or a JPJ runner, it appears
        here.
      </EmptyState>
    </section>

    <!-- Problem log: unexpected errors from visitors' devices -->
    <section>
      <h2 class="section-title">Problem log</h2>
      <ErrorReportList />
    </section>
  </section>
</template>

<style scoped>
.admin {
  display: grid;
  gap: var(--space-8);
  padding-bottom: var(--space-8);
}

.admin__count {
  padding: 2px 10px;
  border-radius: var(--radius-pill);
  background: var(--color-accent-soft);
  color: var(--color-accent);
  font-family: var(--font-body);
  font-size: 13px;
  font-weight: 700;
}

.admin__history {
  margin-top: var(--space-4);
}

.admin__history summary {
  margin-bottom: var(--space-3);
  color: var(--color-text-muted);
}
</style>
