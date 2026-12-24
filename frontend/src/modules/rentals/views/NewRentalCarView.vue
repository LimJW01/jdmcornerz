<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import RentalCarForm from '@/modules/rentals/components/RentalCarForm.vue'
import { useAuth } from '@/modules/account/composables/useAuth'
import { showToast } from '@/shared/composables/useToast'
import { reportError } from '@backend/shared/errorReportService'
import { createRentalCar } from '@backend/rentals/rentalCarService'

// The "List your car for rent" page.

const router = useRouter()
const { user } = useAuth()

const busy = ref(false)
const errorMessage = ref('')

async function handleSubmit({ fields, photos }) {
  errorMessage.value = ''
  busy.value = true
  try {
    const id = await createRentalCar(user.value.id, fields, photos)
    showToast('Your car is open for bookings')
    router.push({ name: 'rental-car-detail', params: { id } })
  } catch (err) {
    reportError(err, 'NewRentalCarView: handleSubmit')
    errorMessage.value = 'Could not list your car. Please check the details and try again.'
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <section class="form-page">
    <h1>List your car for rent</h1>
    <p class="page-subtitle">
      Renters pick their dates or make an offer, and you accept or decline each request.
    </p>
    <div class="form-panel surface-card">
      <RentalCarForm :busy="busy" :error-message="errorMessage" @submit="handleSubmit" />
    </div>
  </section>
</template>
