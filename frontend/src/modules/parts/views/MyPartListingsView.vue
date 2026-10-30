<script setup>
import { Cog, TriangleAlert } from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import EmptyState from '@/shared/components/EmptyState.vue'
import LoadingSkeleton from '@/shared/components/LoadingSkeleton.vue'
import PartListingCard from '@/modules/parts/components/PartListingCard.vue'
import { useAsyncData } from '@/shared/composables/useAsyncData'
import { askConfirm } from '@/shared/composables/useConfirm'
import { useAuth } from '@/modules/account/composables/useAuth'
import { useRowAction } from '@/shared/composables/useRowAction'
import {
  deletePartListing,
  fetchMyPartListings,
  setPartListingStatus,
} from '@backend/parts/partListingService'

// My part listings: the parts a user is selling, with buttons to edit, mark as sold, relist or delete.

const { user } = useAuth()
const { data: parts, loading, error } = useAsyncData(() => fetchMyPartListings(user.value.id))

// After each action, reload the list so the page shows the new state.
const { busyId, run } = useRowAction(async () => {
  parts.value = await fetchMyPartListings(user.value.id)
})

async function handleDelete(part) {
  const confirmed = await askConfirm({
    title: `Delete ${part.title}?`,
    message: 'The listing and its photos are removed. This cannot be undone.',
    confirmLabel: 'Delete',
  })
  if (!confirmed) return
  run(part, () => deletePartListing(part), 'Part listing deleted')
}
</script>

<template>
  <section>
    <div class="page-header">
      <div>
        <h1>My part listings</h1>
        <p class="page-subtitle">Parts you are selling. Mark them as sold when they are gone.</p>
      </div>
      <BaseButton v-if="parts.length" :to="{ name: 'new-part-listing' }"
        >Sell another part</BaseButton
      >
    </div>

    <LoadingSkeleton v-if="loading" />
    <EmptyState v-else-if="error" tone="error" :icon="TriangleAlert">
      Could not load your parts. Please try again later.
    </EmptyState>
    <div v-else-if="parts.length" class="card-grid">
      <PartListingCard v-for="part in parts" :key="part.id" :part="part" show-status>
        <template #actions>
          <BaseButton :to="{ name: 'edit-part-listing', params: { id: part.id } }" variant="ghost">
            Edit
          </BaseButton>
          <BaseButton
            v-if="part.status === 'active'"
            variant="ghost"
            :disabled="busyId === part.id"
            @click="run(part, () => setPartListingStatus(part.id, 'sold'), 'Marked as sold')"
          >
            Mark as sold
          </BaseButton>
          <BaseButton
            v-else
            variant="ghost"
            :disabled="busyId === part.id"
            @click="run(part, () => setPartListingStatus(part.id, 'active'), 'Listed again')"
          >
            Relist
          </BaseButton>
          <BaseButton variant="ghost" :disabled="busyId === part.id" @click="handleDelete(part)">
            Delete
          </BaseButton>
        </template>
      </PartListingCard>
    </div>
    <EmptyState v-else :icon="Cog" title="No parts listed yet">
      Got a half-cut or spare parts? List them for free.
      <template #actions>
        <BaseButton :to="{ name: 'new-part-listing' }">Sell your first part</BaseButton>
      </template>
    </EmptyState>
  </section>
</template>
