<script setup>
import { CarFront, TriangleAlert } from 'lucide-vue-next'
import BaseButton from '@/components/common/BaseButton.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import ListingCard from '@/components/listings/ListingCard.vue'
import { useAsyncData } from '@/composables/useAsyncData'
import { useAuth } from '@/composables/useAuth'
import { useRowAction } from '@/composables/useRowAction'
import {
  deleteListing,
  fetchMyListings,
  renewListing,
  setListingStatus,
} from '@/services/listingService'
import { isListingExpired } from '@/utils/listing'

const { user } = useAuth()
const { data: listings, loading, error } = useAsyncData(() => fetchMyListings(user.value.id))

// After each action, reload the list so the page shows the new state.
const { busyId, actionError, run } = useRowAction(async () => {
  listings.value = await fetchMyListings(user.value.id)
})

function handleDelete(listing) {
  if (!confirm(`Delete "${listing.title}"? This cannot be undone.`)) return
  run(listing, () => deleteListing(listing))
}
</script>

<template>
  <section>
    <h1>My listings</h1>
    <p class="page-subtitle">Cars you are selling. Listings stay up for 60 days.</p>
    <BaseButton v-if="listings.length" :to="{ name: 'new-listing' }">Sell another car</BaseButton>
    <p v-if="actionError" class="form-message form-message--error">{{ actionError }}</p>

    <EmptyState v-if="loading" loading>Loading your listings...</EmptyState>
    <EmptyState v-else-if="error" tone="error" :icon="TriangleAlert">
      Could not load your listings. Please try again later.
    </EmptyState>
    <div v-else-if="listings.length" class="card-grid listings-grid">
      <ListingCard v-for="listing in listings" :key="listing.id" :listing="listing" show-status>
        <template #actions>
          <BaseButton :to="{ name: 'edit-listing', params: { id: listing.id } }" variant="ghost">
            Edit
          </BaseButton>
          <BaseButton
            v-if="listing.status === 'active'"
            variant="ghost"
            :disabled="busyId === listing.id"
            @click="run(listing, () => setListingStatus(listing.id, 'sold'))"
          >
            Mark as sold
          </BaseButton>
          <BaseButton
            v-else
            variant="ghost"
            :disabled="busyId === listing.id"
            @click="run(listing, () => setListingStatus(listing.id, 'active'))"
          >
            Relist
          </BaseButton>
          <BaseButton
            v-if="isListingExpired(listing)"
            :disabled="busyId === listing.id"
            @click="run(listing, () => renewListing(listing.id))"
          >
            Renew 60 days
          </BaseButton>
          <BaseButton
            variant="ghost"
            :disabled="busyId === listing.id"
            @click="handleDelete(listing)"
          >
            Delete
          </BaseButton>
        </template>
      </ListingCard>
    </div>
    <EmptyState v-else :icon="CarFront" title="No listings yet">
      You have not listed any car yet.
      <template #actions>
        <BaseButton :to="{ name: 'new-listing' }">Sell your first car</BaseButton>
      </template>
    </EmptyState>
  </section>
</template>

<style scoped>
.listings-grid {
  margin-top: var(--space-4);
}
</style>
