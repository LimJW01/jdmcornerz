<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { TriangleAlert } from 'lucide-vue-next'
import EmptyState from '@/shared/components/EmptyState.vue'
import LoadingSkeleton from '@/shared/components/LoadingSkeleton.vue'
import NoBusinessYet from '@/modules/business/components/NoBusinessYet.vue'
import ServiceVendorPageForm from '@/modules/carServices/components/ServiceVendorPageForm.vue'
import { useAsyncData } from '@/shared/composables/useAsyncData'
import { useAuth } from '@/modules/account/composables/useAuth'
import { showToast } from '@/shared/composables/useToast'
import {
  fetchManagedServiceVendor,
  updateServiceVendor,
} from '@backend/carServices/serviceVendorService'
import { reportError } from '@backend/shared/errorReportService'

// Lets a service vendor change what customers see on their page.

const router = useRouter()
const { user } = useAuth()

const {
  data: vendor,
  loading,
  error,
} = useAsyncData(() => fetchManagedServiceVendor(user.value.id), null)

const busy = ref(false)
const errorMessage = ref('')

async function handleSubmit(fields) {
  errorMessage.value = ''
  busy.value = true
  try {
    await updateServiceVendor(vendor.value.id, fields)
    showToast('Your page is updated')
    router.push({ name: 'service-vendor-detail', params: { id: vendor.value.id } })
  } catch (err) {
    reportError(err, 'EditServiceVendorView: handleSubmit')
    errorMessage.value = 'Could not save your changes. Please check the details and try again.'
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <section class="form-page">
    <LoadingSkeleton v-if="loading" layout="page" />
    <EmptyState v-else-if="error" tone="error" :icon="TriangleAlert">
      Could not load your page. Please try again later.
    </EmptyState>
    <NoBusinessYet v-else-if="!vendor" noun="car service" />

    <template v-else>
      <h1>Edit your page</h1>
      <p class="page-subtitle">What customers see about {{ vendor.name }}.</p>
      <div class="form-panel surface-card">
        <ServiceVendorPageForm
          :vendor="vendor"
          :busy="busy"
          :error-message="errorMessage"
          @submit="handleSubmit"
        />
      </div>
    </template>
  </section>
</template>
