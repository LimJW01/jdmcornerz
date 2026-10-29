<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { TriangleAlert } from 'lucide-vue-next'
import EmptyState from '@/components/common/EmptyState.vue'
import CarListingForm from '@/components/cars/CarListingForm.vue'
import { useAsyncData } from '@/composables/useAsyncData'
import { useAuth } from '@/composables/useAuth'
import { fetchCarListingById, updateCarListing } from '@/services/carListingService'

// Lets a seller change one of their car cars.

const route = useRoute()
const router = useRouter()
const { user } = useAuth()

const { data: car, loading, error } = useAsyncData(() => fetchCarListingById(route.params.id), null)

const busy = ref(false)
const errorMessage = ref('')

async function handleSubmit({ fields }) {
  errorMessage.value = ''
  busy.value = true
  try {
    await updateCarListing(car.value.id, fields)
    router.push({ name: 'car-detail', params: { id: car.value.id } })
  } catch (err) {
    console.error(err)
    errorMessage.value = 'Could not save your changes. Please check the details and try again.'
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <section>
    <EmptyState v-if="loading" loading>Loading...</EmptyState>
    <EmptyState v-else-if="error" tone="error" :icon="TriangleAlert">
      Could not load this car. Please try again later.
    </EmptyState>
    <EmptyState v-else-if="!listing || car.userId !== user.id">Listing not found.</EmptyState>

    <template v-else>
      <h1>Edit listing</h1>
      <div class="form-panel glass-card">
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
