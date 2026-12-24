<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { SearchX, TriangleAlert } from 'lucide-vue-next'
import EmptyState from '@/shared/components/EmptyState.vue'
import LoadingSkeleton from '@/shared/components/LoadingSkeleton.vue'
import RentalCarForm from '@/modules/rentals/components/RentalCarForm.vue'
import { useAsyncData } from '@/shared/composables/useAsyncData'
import { useAuth } from '@/modules/account/composables/useAuth'
import { showToast } from '@/shared/composables/useToast'
import { reportError } from '@backend/shared/errorReportService'
import { fetchRentalCarById, updateRentalCar } from '@backend/rentals/rentalCarService'

// Lets an owner change one of their rental cars, including its photos.

const route = useRoute()
const router = useRouter()
const { user } = useAuth()

const { data: car, loading, error } = useAsyncData(() => fetchRentalCarById(route.params.id), null)

const busy = ref(false)
const errorMessage = ref('')

async function handleSubmit({ fields, photos }) {
  errorMessage.value = ''
  busy.value = true
  try {
    await updateRentalCar(car.value, fields, photos)
    showToast('Changes saved')
    router.push({ name: 'rental-car-detail', params: { id: car.value.id } })
  } catch (err) {
    reportError(err, 'EditRentalCarView: handleSubmit')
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
      Could not load this car. Please try again later.
    </EmptyState>
    <EmptyState
      v-else-if="!car || car.userId !== user.id"
      :icon="SearchX"
      title-tag="h1"
      title="Car not found"
    >
      Only the owner can edit a listing, and this one may have been removed.
    </EmptyState>

    <template v-else>
      <h1>Edit rental car</h1>
      <p class="page-subtitle">New prices apply to new requests; earlier ones keep their price.</p>
      <div class="form-panel surface-card">
        <RentalCarForm
          :car="car"
          :busy="busy"
          :error-message="errorMessage"
          @submit="handleSubmit"
        />
      </div>
    </template>
  </section>
</template>
