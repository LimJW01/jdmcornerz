<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import CarMeetForm from '@/modules/meets/components/CarMeetForm.vue'
import { showToast } from '@/shared/composables/useToast'
import { createCarMeet } from '@backend/meets/carMeetService'
import { reportError } from '@backend/shared/errorReportService'
import { t } from '@/shared/composables/useLanguage'

// The "Post a meet" page.

const router = useRouter()

const busy = ref(false)
const errorMessage = ref('')

async function handleSubmit(fields) {
  errorMessage.value = ''
  busy.value = true
  try {
    const id = await createCarMeet(fields)
    showToast(t('Meet posted. Share it with your friends!'))
    router.push({ name: 'car-meet-detail', params: { id } })
  } catch (err) {
    reportError(err, 'NewCarMeetView: handleSubmit')
    errorMessage.value = t('Could not post your meet. Please check the details and try again.')
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <section class="form-page">
    <h1>{{ t('Post a meet') }}</h1>
    <p class="page-subtitle">
      {{
        t(
          'Share a car meet, touge run, track day or car show. It shows up for everyone straight away.',
        )
      }}
    </p>
    <div class="form-panel surface-card">
      <CarMeetForm :busy="busy" :error-message="errorMessage" @submit="handleSubmit" />
    </div>
  </section>
</template>
