<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import CarMeetForm from '@/components/meets/CarMeetForm.vue'
import { showToast } from '@/composables/useToast'
import { createCarMeet } from '@/services/carMeetService'

// The "Post a meet" page.

const router = useRouter()

const busy = ref(false)
const errorMessage = ref('')

async function handleSubmit(fields) {
  errorMessage.value = ''
  busy.value = true
  try {
    const id = await createCarMeet(fields)
    showToast('Meet posted. Share it with your friends!')
    router.push({ name: 'car-meet-detail', params: { id } })
  } catch (err) {
    console.error(err)
    errorMessage.value = 'Could not post your meet. Please check the details and try again.'
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <section>
    <h1>Post a meet</h1>
    <p class="page-subtitle">
      Share a car meet, touge run, track day or car show. It shows up for everyone straight away.
    </p>
    <div class="form-panel glass-card">
      <CarMeetForm :busy="busy" :error-message="errorMessage" @submit="handleSubmit" />
    </div>
  </section>
</template>
