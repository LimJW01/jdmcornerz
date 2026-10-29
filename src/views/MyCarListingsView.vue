<script setup>
import { CarFront, TriangleAlert } from 'lucide-vue-next'
import BaseButton from '@/components/common/BaseButton.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import CarListingCard from '@/components/cars/CarListingCard.vue'
import { useAsyncData } from '@/composables/useAsyncData'
import { useAuth } from '@/composables/useAuth'
import { useRowAction } from '@/composables/useRowAction'
import {
  deleteCarListing,
  fetchMyCarListings,
  renewCarListing,
  setCarListingStatus,
} from '@/services/carListingService'
import { isExpired } from '@/utils/expiry'

// My car cars: the cars a user is selling, with buttons to edit, mark as sold, relist,
// renew or delete.

const { user } = useAuth()
const { data: cars, loading, error } = useAsyncData(() => fetchMyCarListings(user.value.id))

// After each action, reload the list so the page shows the new state.
const { busyId, actionError, run } = useRowAction(async () => {
  cars.value = await fetchMyCarListings(user.value.id)
})

function handleDelete(car) {
  if (!confirm(`Delete "${car.title}"? This cannot be undone.`)) return
  run(car, () => deleteCarListing(car))
}
</script>

<template>
  <section>
    <div class="page-header">
      <div>
        <h1>My car listings</h1>
        <p class="page-subtitle">Cars you are selling. Listings stay up for 60 days.</p>
      </div>
      <BaseButton v-if="cars.length" :to="{ name: 'new-car-listing' }">Sell another car</BaseButton>
    </div>
    <p v-if="actionError" class="form-message form-message--error">{{ actionError }}</p>

    <EmptyState v-if="loading" loading>Loading your cars...</EmptyState>
    <EmptyState v-else-if="error" tone="error" :icon="TriangleAlert">
      Could not load your cars. Please try again later.
    </EmptyState>
    <div v-else-if="cars.length" class="card-grid">
      <CarListingCard v-for="car in cars" :key="car.id" :car="car" show-status>
        <template #actions>
          <BaseButton :to="{ name: 'edit-car-listing', params: { id: car.id } }" variant="ghost">
            Edit
          </BaseButton>
          <BaseButton
            v-if="car.status === 'active'"
            variant="ghost"
            :disabled="busyId === car.id"
            @click="run(car, () => setCarListingStatus(car.id, 'sold'))"
          >
            Mark as sold
          </BaseButton>
          <BaseButton
            v-else
            variant="ghost"
            :disabled="busyId === car.id"
            @click="run(car, () => setCarListingStatus(car.id, 'active'))"
          >
            Relist
          </BaseButton>
          <BaseButton
            v-if="isExpired(car)"
            :disabled="busyId === car.id"
            @click="run(car, () => renewCarListing(car.id))"
          >
            Renew 60 days
          </BaseButton>
          <BaseButton variant="ghost" :disabled="busyId === car.id" @click="handleDelete(car)">
            Delete
          </BaseButton>
        </template>
      </CarListingCard>
    </div>
    <EmptyState v-else :icon="CarFront" title="No listings yet">
      You have not listed any car yet.
      <template #actions>
        <BaseButton :to="{ name: 'new-car-listing' }">Sell your first car</BaseButton>
      </template>
    </EmptyState>
  </section>
</template>
