<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import ListingForm from '@/components/listings/ListingForm.vue'
import { useAuth } from '@/composables/useAuth'
import { createListing } from '@/services/listingService'

// The "Sell your car" page.

const router = useRouter()
const { user } = useAuth()

const busy = ref(false)
const errorMessage = ref('')

async function handleSubmit({ fields, files }) {
  errorMessage.value = ''
  busy.value = true
  try {
    const id = await createListing(user.value.id, fields, files)
    router.push({ name: 'car-detail', params: { id } })
  } catch (err) {
    console.error(err)
    errorMessage.value = 'Could not post your listing. Please check the details and try again.'
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <section>
    <h1>Sell your car</h1>
    <p class="page-subtitle">
      Your listing goes live straight away and stays up for 60 days. You can renew it later.
    </p>
    <div class="form-panel glass-card">
      <ListingForm :busy="busy" :error-message="errorMessage" @submit="handleSubmit" />
    </div>
  </section>
</template>
