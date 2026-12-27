<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { TriangleAlert } from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import BaseTag from '@/shared/components/BaseTag.vue'
import EmptyState from '@/shared/components/EmptyState.vue'
import LoadingSkeleton from '@/shared/components/LoadingSkeleton.vue'
import CarListingCard from '@/modules/cars/components/CarListingCard.vue'
import WantedCarForm from '@/modules/cars/components/WantedCarForm.vue'
import { useReloadOnNotification } from '@/modules/notifications/composables/useReloadOnNotification'
import { useAsyncData } from '@/shared/composables/useAsyncData'
import { askConfirm } from '@/shared/composables/useConfirm'
import { useRowAction } from '@/shared/composables/useRowAction'
import { transmissionLabel } from '@/shared/constants/carOptions'
import { formatMileage, formatPrice } from '@/shared/utils/format'
import { createWantedCar, deleteWantedCar, fetchWantedCars } from '@backend/cars/wantedCarService'

// Find my car: someone says which car they want, sees the ones for sale now, and gets a
// notification when another one is posted.

const router = useRouter()
const { data: wantedCars, loading, error, reload } = useAsyncData(fetchWantedCars)
useReloadOnNotification(reload)

const formKey = ref(0) // a new key gives an empty form after saving
const { busyId, run } = useRowAction(reload)

function handleAdd(fields) {
  run(
    { id: 'new' },
    async () => {
      await createWantedCar(fields)
      await router.replace({ query: {} })
      formKey.value++
    },
    `We will tell you when a ${fields.brand} ${fields.model} is posted`,
  )
}

async function handleRemove(wanted) {
  const confirmed = await askConfirm({
    title: `Stop looking for ${wanted.brand} ${wanted.model}?`,
    message: 'You will no longer be told when one is posted.',
    confirmLabel: 'Stop looking',
  })
  if (confirmed) run(wanted, () => deleteWantedCar(wanted.id), 'Removed')
}

function wishes(wanted) {
  return [
    wanted.maxPrice && `Up to ${formatPrice(wanted.maxPrice)}`,
    wanted.yearFrom && `${wanted.yearFrom} or newer`,
    wanted.maxMileageKm && `Up to ${formatMileage(wanted.maxMileageKm)}`,
    wanted.transmission && transmissionLabel(wanted.transmission),
    wanted.state,
  ].filter(Boolean)
}
</script>

<template>
  <section>
    <h1>Find my car</h1>
    <p class="page-subtitle">
      Tell us which car you want. See the ones for sale now, and get a notification when another is
      posted.
    </p>
    <WantedCarForm :key="formKey" :busy="busyId === 'new'" @submit="handleAdd" />

    <LoadingSkeleton v-if="loading" class="wanted-car" />
    <EmptyState v-else-if="error" tone="error" :icon="TriangleAlert">
      Could not load your wanted cars. Please try again later.
    </EmptyState>
    <template v-else>
      <section v-for="wanted in wantedCars" :key="wanted.id" class="wanted-car">
        <div class="page-header">
          <div>
            <h2 class="section-title">
              {{ wanted.brand }} {{ wanted.model }} ({{ wanted.matches.length }})
            </h2>
            <div v-if="wishes(wanted).length" class="tag-row">
              <BaseTag v-for="wish in wishes(wanted)" :key="wish">{{ wish }}</BaseTag>
            </div>
          </div>
          <BaseButton
            variant="plain"
            :disabled="busyId === wanted.id"
            @click="handleRemove(wanted)"
          >
            Stop looking
          </BaseButton>
        </div>
        <div v-if="wanted.matches.length" class="card-grid">
          <CarListingCard v-for="car in wanted.matches" :key="car.id" :car="car" />
        </div>
        <p v-else class="form-hint">None for sale right now. We tell you when one is posted.</p>
      </section>
    </template>
  </section>
</template>

<style scoped>
.wanted-car {
  margin-top: var(--space-8);
}

.wanted-car .page-header {
  margin-bottom: var(--space-3);
}

.wanted-car .section-title {
  overflow-wrap: anywhere;
}
</style>
