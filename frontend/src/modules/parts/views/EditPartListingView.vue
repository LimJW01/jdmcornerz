<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { SearchX, TriangleAlert } from 'lucide-vue-next'
import EmptyState from '@/shared/components/EmptyState.vue'
import LoadingSkeleton from '@/shared/components/LoadingSkeleton.vue'
import PartListingForm from '@/modules/parts/components/PartListingForm.vue'
import { useAsyncData } from '@/shared/composables/useAsyncData'
import { useAuth } from '@/modules/account/composables/useAuth'
import { showToast } from '@/shared/composables/useToast'
import { reportError } from '@backend/shared/errorReportService'
import { fetchPartListingById, updatePartListing } from '@backend/parts/partListingService'
import { t } from '@/shared/composables/useLanguage'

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
    showToast(t('Changes saved'))
    router.push({ name: 'part-listing-detail', params: { id: part.value.id } })
  } catch (err) {
    reportError(err, 'EditPartListingView: handleSubmit')
    errorMessage.value = t('Could not save your changes. Please check the details and try again.')
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <section class="form-page">
    <LoadingSkeleton v-if="loading" layout="page" />
    <EmptyState v-else-if="error" tone="error" :icon="TriangleAlert">
      {{ t('Could not load this part. Please try again later.') }}
    </EmptyState>
    <EmptyState
      v-else-if="!part || part.userId !== user.id"
      :icon="SearchX"
      title-tag="h1"
      :title="t('Part not found')"
    >
      {{ t('Only the seller can edit a listing, and this one may have been removed.') }}
    </EmptyState>

    <template v-else>
      <h1>{{ t('Edit part') }}</h1>
      <div class="form-panel surface-card">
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
