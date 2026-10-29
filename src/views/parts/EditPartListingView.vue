<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { TriangleAlert } from 'lucide-vue-next'
import EmptyState from '@/components/common/EmptyState.vue'
import LoadingSkeleton from '@/components/common/LoadingSkeleton.vue'
import PartListingForm from '@/components/parts/PartListingForm.vue'
import { useAsyncData } from '@/composables/useAsyncData'
import { useAuth } from '@/composables/useAuth'
import { showToast } from '@/composables/useToast'
import { reportError } from '@/services/errorReportService'
import { fetchPartListingById, updatePartListing } from '@/services/partListingService'

// Lets a seller change one of their part listings, including its photos.

const route = useRoute()
const router = useRouter()
const { user } = useAuth()

const {
  data: part,
  loading,
  error,
} = useAsyncData(() => fetchPartListingById(route.params.id), null)

const busy = ref(false)
const errorMessage = ref('')

async function handleSubmit({ fields, photos }) {
  errorMessage.value = ''
  busy.value = true
  try {
    await updatePartListing(part.value, fields, photos)
    showToast('Changes saved')
    router.push({ name: 'part-listing-detail', params: { id: part.value.id } })
  } catch (err) {
    reportError(err, 'EditPartListingView: handleSubmit')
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
      Could not load this part. Please try again later.
    </EmptyState>
    <EmptyState v-else-if="!part || part.userId !== user.id">Part not found.</EmptyState>

    <template v-else>
      <h1>Edit part</h1>
      <div class="form-panel glass-card">
        <PartListingForm
          :part="part"
          :busy="busy"
          :error-message="errorMessage"
          @submit="handleSubmit"
        />
      </div>
    </template>
  </section>
</template>
