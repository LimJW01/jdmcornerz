<script setup>
import { CarFront, TriangleAlert } from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import EmptyState from '@/shared/components/EmptyState.vue'
import LoadingSkeleton from '@/shared/components/LoadingSkeleton.vue'
import CarListingCard from '@/modules/cars/components/CarListingCard.vue'
import { useAsyncData } from '@/shared/composables/useAsyncData'
import { askConfirm } from '@/shared/composables/useConfirm'
import { useAuth } from '@/modules/account/composables/useAuth'
import { useRowAction } from '@/shared/composables/useRowAction'
import {
  deleteCarListing,
  fetchMyCarListings,
  renewCarListing,
  setCarListingStatus,
} from '@backend/cars/carListingService'
import { canRenew } from '@/modules/cars/utils/expiry'

// My car listings: the cars a user is selling, with buttons to edit, mark as sold, relist,
// renew or delete.

const { user } = useAuth()
const { data: cars, loading, error } = useAsyncData(() => fetchMyCarListings(user.value.id))

// After each action, reload the list so the page shows the new state.
const { busyId, run } = useRowAction(async () => {
  cars.value = await fetchMyCarListings(user.value.id)
})

async function handleDelete(car) {
  const confirmed = await askConfirm({
    title: `Delete ${car.title}?`,
    message: 'The listing and its photos are removed. This cannot be undone.',
    confirmLabel: 'Delete',
  })
  if (!confirmed) return
  run(car, () => deleteCarListing(car), 'Car listing deleted')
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

    <LoadingSkeleton v-if="loading" />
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
            @click="run(car, () => setCarListingStatus(car.id, 'sold'), 'Marked as sold')"
          >
            Mark as sold
          </BaseButton>
          <BaseButton
            v-else
            variant="ghost"
            :disabled="busyId === car.id"
            @click="run(car, () => setCarListingStatus(car.id, 'active'), 'Listed again')"
          >
            Relist
          </BaseButton>
          <BaseButton
            v-if="car.status === 'active' && canRenew(car)"
            :disabled="busyId === car.id"
            @click="run(car, () => renewCarListing(car.id), 'Renewed for another 60 days')"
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
