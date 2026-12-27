<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import CarListingForm from '@/modules/cars/components/CarListingForm.vue'
import { useAuth } from '@/modules/account/composables/useAuth'
import { showToast } from '@/shared/composables/useToast'
import { createCarListing } from '@backend/cars/carListingService'
import { reportError } from '@backend/shared/errorReportService'
import { t } from '@/shared/composables/useLanguage'

// The "Sell your car" page.

const router = useRouter()
const { user } = useAuth()

const busy = ref(false)
const errorMessage = ref('')

async function handleSubmit({ fields, photos }) {
  errorMessage.value = ''
  busy.value = true
  try {
    const id = await createCarListing(user.value.id, fields, photos)
    showToast(t('Your car is now listed'))
    router.push({ name: 'car-listing-detail', params: { id } })
  } catch (err) {
    reportError(err, 'NewCarListingView: handleSubmit')
    errorMessage.value = t('Could not post your car. Please check the details and try again.')
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <section class="form-page">
    <h1>{{ t('Sell your car') }}</h1>
    <p class="page-subtitle">
      {{
        t('Your listing goes live straight away and stays up for 60 days. You can renew it later.')
      }}
    </p>
    <div class="form-panel surface-card">
      <CarListingForm :busy="busy" :error-message="errorMessage" @submit="handleSubmit" />
    </div>
  </section>
</template>
