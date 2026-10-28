<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { TriangleAlert } from 'lucide-vue-next'
import EmptyState from '@/components/common/EmptyState.vue'
import ListingForm from '@/components/listings/ListingForm.vue'
import { useAsyncData } from '@/composables/useAsyncData'
import { useAuth } from '@/composables/useAuth'
import { fetchListingById, updateListing } from '@/services/listingService'

// Lets a seller change one of their car listings.

const route = useRoute()
const router = useRouter()
const { user } = useAuth()

const {
  data: listing,
  loading,
  error,
} = useAsyncData(() => fetchListingById(route.params.id), null)

const busy = ref(false)
const errorMessage = ref('')

async function handleSubmit({ fields }) {
  errorMessage.value = ''
  busy.value = true
  try {
    await updateListing(listing.value.id, fields)
    router.push({ name: 'car-detail', params: { id: listing.value.id } })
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
      Could not load this listing. Please try again later.
    </EmptyState>
    <EmptyState v-else-if="!listing || listing.userId !== user.id">Listing not found.</EmptyState>

    <template v-else>
      <h1>Edit listing</h1>
      <div class="form-panel glass-card">
        <ListingForm
          :listing="listing"
          :busy="busy"
          :error-message="errorMessage"
          @submit="handleSubmit"
        />
      </div>
    </template>
  </section>
</template>
