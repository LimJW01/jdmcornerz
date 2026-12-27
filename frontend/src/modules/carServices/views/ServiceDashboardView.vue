<script setup>
import { computed } from 'vue'
import { Inbox, TriangleAlert } from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import EmptyState from '@/shared/components/EmptyState.vue'
import LoadingSkeleton from '@/shared/components/LoadingSkeleton.vue'
import NoBusinessYet from '@/modules/business/components/NoBusinessYet.vue'
import ServiceAppointmentList from '@/modules/carServices/components/ServiceAppointmentList.vue'
import { useAsyncData } from '@/shared/composables/useAsyncData'
import { useAuth } from '@/modules/account/composables/useAuth'
import { useReloadOnNotification } from '@/modules/notifications/composables/useReloadOnNotification'
import { SERVICE_DASHBOARD_GROUPS } from '@/modules/carServices/constants/carServices'
import { fetchVendorAppointments } from '@backend/carServices/serviceAppointmentService'
import { fetchManagedServiceVendor } from '@backend/carServices/serviceVendorService'
import { groupByStatus, replaceById } from '@/shared/utils/collections'
import { t } from '@/shared/composables/useLanguage'

// Where a service vendor (towing, road tax, insurance...) answers their appointments.

const { user } = useAuth()

async function loadDashboard() {
  const vendor = await fetchManagedServiceVendor(user.value.id)
  return { vendor, appointments: vendor ? await fetchVendorAppointments(vendor.id) : [] }
}

const {
  data: dashboard,
  loading,
  error,
  reload,
} = useAsyncData(loadDashboard, { vendor: null, appointments: [] })
useReloadOnNotification(reload)

const groups = computed(() => groupByStatus(dashboard.value.appointments, SERVICE_DASHBOARD_GROUPS))

function handleUpdated(appointment) {
  dashboard.value.appointments = replaceById(dashboard.value.appointments, appointment)
}
</script>

<template>
  <section>
    <LoadingSkeleton v-if="loading" />
    <EmptyState v-else-if="error" tone="error" :icon="TriangleAlert">
      {{ t('Could not load the dashboard. Please try again later.') }}
    </EmptyState>
    <NoBusinessYet v-else-if="!dashboard.vendor" />

    <template v-else>
      <div class="page-header">
        <div>
          <h1>{{ t('Appointments') }}</h1>
          <p class="page-subtitle">{{ dashboard.vendor.name }}</p>
        </div>
        <div class="button-row">
          <BaseButton :to="{ name: 'edit-service-vendor' }">{{ t('Edit your page') }}</BaseButton>
          <BaseButton
            :to="{ name: 'service-vendor-detail', params: { id: dashboard.vendor.id } }"
            variant="ghost"
          >
            {{ t('View it') }}
          </BaseButton>
        </div>
      </div>

      <p v-if="!dashboard.vendor.priceFrom" class="notice">
        {{
          t('Your page says "Ask for the price". Set your starting price so more customers book.')
        }}
      </p>

      <section v-for="group in groups" :key="group.title" class="list-group">
        <h2 class="section-title">{{ group.title }} ({{ group.items.length }})</h2>
        <ServiceAppointmentList :appointments="group.items" @updated="handleUpdated" />
      </section>
      <EmptyState v-if="!groups.length" :icon="Inbox" :title="t('No appointments yet')">
        {{ t('When a customer books, it appears here and you get a notification.') }}
      </EmptyState>
    </template>
  </section>
</template>
