<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { SearchX, TriangleAlert } from 'lucide-vue-next'
import EmptyState from '@/shared/components/EmptyState.vue'
import LoadingSkeleton from '@/shared/components/LoadingSkeleton.vue'
import CarListingForm from '@/modules/cars/components/CarListingForm.vue'
import { useAsyncData } from '@/shared/composables/useAsyncData'
import { useAuth } from '@/modules/account/composables/useAuth'
import { showToast } from '@/shared/composables/useToast'
import { fetchCarListingById, updateCarListing } from '@backend/cars/carListingService'
import { reportError } from '@backend/shared/errorReportService'
import { t } from '@/shared/composables/useLanguage'

// Lets a seller change one of their car listings, including its photos.

const route = useRoute()
const router = useRouter()
const { user } = useAuth()

const { data: car, loading, error } = useAsyncData(() => fetchCarListingById(route.params.id), null)

const busy = ref(false)
const errorMessage = ref('')

async function handleSubmit({ fields, photos }) {
  errorMessage.value = ''
  busy.value = true
  try {
    await updateCarListing(car.value, fields, photos)
    showToast(t('Changes saved'))
    router.push({ name: 'car-listing-detail', params: { id: car.value.id } })
  } catch (err) {
    reportError(err, 'EditCarListingView: handleSubmit')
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
      {{ t('Could not load this car. Please try again later.') }}
    </EmptyState>
    <EmptyState
      v-else-if="!car || car.userId !== user.id"
      :icon="SearchX"
      title-tag="h1"
      :title="t('Car not found')"
    >
      {{ t('Only the seller can edit a listing, and this one may have been removed.') }}
    </EmptyState>

    <template v-else>
      <h1>{{ t('Edit listing') }}</h1>
      <div class="form-panel surface-card">
        <CarListingForm
          :car="car"
          :busy="busy"
          :error-message="errorMessage"
          @submit="handleSubmit"
        />
      </div>
    </template>
  </section>
</template>
