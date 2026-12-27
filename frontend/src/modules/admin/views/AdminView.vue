<script setup>
import { computed } from 'vue'
import { CalendarClock, Flag, Store, TriangleAlert } from 'lucide-vue-next'
import BusinessApplicationCard from '@/modules/admin/components/BusinessApplicationCard.vue'
import ErrorReportList from '@/modules/admin/components/ErrorReportList.vue'
import ListingReportCard from '@/modules/admin/components/ListingReportCard.vue'
import ServiceAppointmentList from '@/modules/carServices/components/ServiceAppointmentList.vue'
import PartnerManager from '@/modules/partners/components/PartnerManager.vue'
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
import { fetchUnmanagedAppointments } from '@backend/carServices/serviceAppointmentService'
import {
  dismissListingReport,
  fetchListingReports,
  removeReportedItem,
} from '@backend/reports/listingReportService'
import { replaceById } from '@/shared/utils/collections'
import { t } from '@/shared/composables/useLanguage'

// The admin page: approve or reject businesses, handle reports, answer car service
// appointments for vendors without a manager of their own, manage the partner links, and read the problem log (errors from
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
} = useAsyncData(fetchListingReports)

const {
  data: appointments,
  loading: appointmentsLoading,
  error: appointmentsError,
} = useAsyncData(fetchUnmanagedAppointments)

const waitingAppointments = computed(
  () => appointments.value.filter((a) => a.status === 'pending').length,
)

// Shows the change; an appointment that is done or declined leaves the list.
function handleAppointmentUpdated(updated) {
  appointments.value =
    updated.status === 'confirmed'
      ? replaceById(appointments.value, updated)
      : appointments.value.filter((a) => a.id !== updated.id)
}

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
  reports.value = await fetchListingReports()
})

async function handleApprove(application) {
  const confirmed = await askConfirm({
    title: t('Approve {businessName}?', { businessName: application.businessName }),
    message: t('Their business goes live on JDM Cornerz straight away.'),
    confirmLabel: t('Approve'),
  })
  if (!confirmed) return
  runApplicationAction(
    application,
    () => approveBusinessApplication(application.id),
    t('{businessName} approved', { businessName: application.businessName }),
  )
}

async function handleReject(application, reason) {
  const confirmed = await askConfirm({
    title: t('Reject {businessName}?', { businessName: application.businessName }),
    message: t('They will see your note and can apply again.'),
    confirmLabel: t('Reject'),
  })
  if (!confirmed) return
  runApplicationAction(
    application,
    () => rejectBusinessApplication(application.id, reason),
    t('{businessName} rejected', { businessName: application.businessName }),
  )
}

async function handleRemoveReported(report) {
  const confirmed = await askConfirm({
    title: t('Remove {title}?', { title: report.item.title }),
    message: t('It disappears for everyone. This cannot be undone.'),
    confirmLabel: t('Remove'),
  })
  if (!confirmed) return
  runReportAction(report, () => removeReportedItem(report), t('Removed'))
}
</script>

<template>
  <section class="admin">
    <div>
      <h1>{{ t('Admin') }}</h1>
      <p class="page-subtitle">
        {{
          t(
            'Approve businesses, handle reported listings, answer service appointments, manage partners, and check the problem log.',
          )
        }}
      </p>
    </div>

    <!-- Business applications -->
    <section>
      <h2 class="section-title">
        {{ t('Business applications') }}
        <span v-if="pendingApplications.length" class="admin__count">
          {{ t('{count} waiting', { count: pendingApplications.length }) }}
        </span>
      </h2>
      <LoadingSkeleton v-if="applicationsLoading" />
      <EmptyState v-else-if="applicationsError" tone="error" :icon="TriangleAlert">
        {{ t('Could not load applications. Is this account an admin?') }}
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
        <EmptyState v-else :icon="Store" :title="t('Nothing waiting')">
          {{ t('New workshop, dealer and car service applications will appear here.') }}
        </EmptyState>

        <details v-if="decidedApplications.length" class="admin__history">
          <summary>
            {{ t('Decided applications ({count})', { count: decidedApplications.length }) }}
          </summary>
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
        {{ t('Reports') }}
        <span v-if="reports.length" class="admin__count">{{
          t('{count} open', { count: reports.length })
        }}</span>
      </h2>
      <LoadingSkeleton v-if="reportsLoading" />
      <EmptyState v-else-if="reportsError" tone="error" :icon="TriangleAlert">
        {{ t('Could not load reports. Is this account an admin?') }}
      </EmptyState>
      <div v-else-if="reports.length" class="card-grid">
        <ListingReportCard
          v-for="report in reports"
          :key="report.id"
          :report="report"
          :busy="busyReportId === report.id"
          @remove="handleRemoveReported(report)"
          @dismiss="
            runReportAction(report, () => dismissListingReport(report.id), t('Report dismissed'))
          "
        />
      </div>
      <EmptyState v-else :icon="Flag" :title="t('No open reports')">
        {{ t('When a member reports a car, part or meet, it will appear here.') }}
      </EmptyState>
    </section>

    <!-- Car service appointments for vendors without a manager of their own -->
    <section>
      <h2 class="section-title">
        {{ t('Car service appointments') }}
        <span v-if="waitingAppointments" class="admin__count">{{
          t('{count} waiting', { count: waitingAppointments })
        }}</span>
      </h2>
      <LoadingSkeleton v-if="appointmentsLoading" />
      <EmptyState v-else-if="appointmentsError" tone="error" :icon="TriangleAlert">
        {{ t('Could not load service appointments. Please try again later.') }}
      </EmptyState>
      <ServiceAppointmentList
        v-else-if="appointments.length"
        :appointments="appointments"
        @updated="handleAppointmentUpdated"
      />
      <EmptyState v-else :icon="CalendarClock" :title="t('No open appointments')">
        {{
          t(
            'Bookings with vendors that have no account of their own appear here for you to answer.',
          )
        }}
      </EmptyState>
    </section>

    <!-- Companies the Rentals and Cars pages link to -->
    <section>
      <h2 class="section-title">{{ t('Partners') }}</h2>
      <PartnerManager />
    </section>

    <!-- Problem log: unexpected errors from visitors' devices -->
    <section>
      <h2 class="section-title">{{ t('Problem log') }}</h2>
      <ErrorReportList />
    </section>
  </section>
</template>

<style scoped>
.admin {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-section);
}

.admin__count {
  margin-left: var(--space-2);
  color: var(--color-accent);
  font-size: 15px;
  letter-spacing: 0;
}

.admin__history {
  margin-top: var(--space-4);
}

.admin__history summary {
  margin-bottom: var(--space-3);
  color: var(--color-text-muted);
}
</style>
