<script setup>
import { computed, ref } from 'vue'
import { BadgeCheck, TriangleAlert } from 'lucide-vue-next'
import BusinessApplicationForm from '@/modules/business/components/BusinessApplicationForm.vue'
import BaseButton from '@/shared/components/BaseButton.vue'
import EmptyState from '@/shared/components/EmptyState.vue'
import LoadingSkeleton from '@/shared/components/LoadingSkeleton.vue'
import StatusBadge from '@/shared/components/StatusBadge.vue'
import { useAsyncData } from '@/shared/composables/useAsyncData'
import { refreshProfile, useAuth } from '@/modules/account/composables/useAuth'
import { showToast } from '@/shared/composables/useToast'
import { APPLICATION_STATUS, businessType } from '@/modules/business/constants/business'
import { reportError } from '@backend/shared/errorReportService'
import {
  createBusinessApplication,
  fetchMyBusinessApplications,
} from '@backend/business/businessApplicationService'
import { formatDate } from '@/shared/utils/format'
import { t } from '@/shared/composables/useLanguage'

// Register my business: a car owner applies to become a workshop, a dealer or a car service, and
// can see whether their application is waiting, approved or not approved.

const { user, role } = useAuth()

async function loadApplications() {
  const found = await fetchMyBusinessApplications(user.value.id)
  // Approved while the site was open: pick up the new account type, also for the menu.
  if (found[0]?.status === 'approved') await refreshProfile()
  return found
}

const { data: applications, loading, error } = useAsyncData(loadApplications)

const latest = computed(() => applications.value[0] ?? null)
const business = computed(() => businessType(role.value)) // undefined for other accounts

// The form shows when there is nothing waiting and the account is not a business yet.
const canApply = computed(
  () =>
    !business.value && latest.value?.status !== 'pending' && latest.value?.status !== 'approved',
)

const busy = ref(false)
const errorMessage = ref('')

async function handleSubmit({ fields, photos }) {
  errorMessage.value = ''
  busy.value = true
  try {
    await createBusinessApplication(user.value.id, fields, photos)
    applications.value = await fetchMyBusinessApplications(user.value.id)
    showToast(t('Application sent. We will review it soon.'))
  } catch (err) {
    reportError(err, 'BusinessApplicationView: handleSubmit')
    errorMessage.value = t(
      'Could not send your application. Please check the details and try again.',
    )
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <section class="form-page">
    <h1>{{ t('Register my business') }}</h1>
    <p class="page-subtitle">
      {{
        t(
          'Run a workshop, sell cars, or offer towing, road tax or inspections? Get bookings and a verified badge on JDM Cornerz, free.',
        )
      }}
    </p>

    <LoadingSkeleton v-if="loading" layout="page" />
    <EmptyState v-else-if="error" tone="error" :icon="TriangleAlert">
      {{ t('Could not load your application. Please try again later.') }}
    </EmptyState>

    <template v-else>
      <EmptyState v-if="business" :icon="BadgeCheck" :title="t('Your business is registered')">
        {{ t('This account is a {business}.', { business: business.label.toLowerCase() }) }}
        <template #actions>
          <BaseButton :to="{ name: business.dashboard }">
            {{ role === 'dealer' ? t('My car listings') : t('Open dashboard') }}
          </BaseButton>
        </template>
      </EmptyState>

      <div v-else-if="latest" class="form-panel surface-card application-status">
        <div class="title-row">
          <strong>{{ latest.businessName }}</strong>
          <StatusBadge v-bind="APPLICATION_STATUS[latest.status]" />
        </div>
        <p class="form-hint">
          {{ businessType(latest.businessType).label }} ·
          {{ t('sent {date}', { date: formatDate(latest.createdAt) }) }}
        </p>
        <p v-if="latest.status === 'pending'">
          {{
            t('Thank you! We are checking your details and will decide within 1–2 working days.')
          }}
        </p>
        <p v-else-if="latest.status === 'rejected'">
          <template v-if="latest.adminNote"
            >{{ t('Reason: {note}', { note: latest.adminNote }) }}<br
          /></template>
          {{ t('You can fix the details and apply again below.') }}
        </p>
      </div>

      <div v-if="canApply" class="form-panel surface-card">
        <BusinessApplicationForm
          :busy="busy"
          :error-message="errorMessage"
          @submit="handleSubmit"
        />
      </div>
    </template>
  </section>
</template>

<style scoped>
.application-status p:last-child {
  margin-bottom: 0;
}
</style>
