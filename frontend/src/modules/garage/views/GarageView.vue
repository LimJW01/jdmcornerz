<script setup>
import { computed, ref } from 'vue'
import { BellRing, Plus, TriangleAlert, Warehouse } from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import EmptyState from '@/shared/components/EmptyState.vue'
import LoadingSkeleton from '@/shared/components/LoadingSkeleton.vue'
import PageHero from '@/shared/components/PageHero.vue'
import WaitingPassportEntries from '@/modules/garage/components/WaitingPassportEntries.vue'
import GarageCarCard from '@/modules/garage/components/GarageCarCard.vue'
import { useGarage } from '@/modules/garage/composables/useGarage'
import { showToast } from '@/shared/composables/useToast'
import { GARAGE_REMINDERS } from '@/modules/garage/constants/garage'
import { reportError } from '@backend/shared/errorReportService'
import { needsAttention } from '@/modules/garage/utils/reminders'

// My garage: the cars a user owns, with their road tax, insurance and service reminders.

const { cars, loading, error, addCar } = useGarage()

// How many reminders, across all cars, are overdue or due within 30 days.
const remindersDue = computed(
  () =>
    cars.value
      .flatMap((car) => GARAGE_REMINDERS.map(({ field }) => car[field]))
      .filter(needsAttention).length,
)

const carName = ref('')
const carNote = ref('')
const addError = ref('')
const adding = ref(false)

async function handleAddCar() {
  addError.value = ''
  adding.value = true
  try {
    await addCar({ name: carName.value.trim(), note: carNote.value.trim() })
    showToast(`${carName.value.trim()} added to your garage`)
    carName.value = ''
    carNote.value = ''
  } catch (err) {
    reportError(err, 'GarageView: handleAddCar')
    addError.value = 'Could not save your car. Please try again.'
  } finally {
    adding.value = false
  }
}
</script>

<template>
  <section>
    <PageHero
      title="My garage"
      subtitle="Your cars, their service history, and reminders for road tax, insurance and servicing."
    />

    <p v-if="remindersDue" class="notice garage__alert">
      <BellRing :size="16" />
      {{ remindersDue }} {{ remindersDue === 1 ? 'reminder needs' : 'reminders need' }} your
      attention soon.
    </p>

    <WaitingPassportEntries :cars="cars" />

    <!-- A real form, so pressing Enter also adds the car -->
    <form class="garage__add" @submit.prevent="handleAddCar">
      <label>
        Car
        <input
          v-model="carName"
          type="text"
          required
          maxlength="80"
          placeholder="e.g. Mazda RX-7 FD3S"
        />
      </label>
      <label>
        Note (optional)
        <input v-model="carNote" type="text" maxlength="120" placeholder="e.g. 13B rebuilt 2024" />
      </label>
      <BaseButton type="submit" :loading="adding"><Plus :size="16" /> Add car</BaseButton>
    </form>
    <p v-if="addError" class="form-message form-message--error">{{ addError }}</p>

    <LoadingSkeleton v-if="loading" />
    <EmptyState v-else-if="error" tone="error" :icon="TriangleAlert">
      Could not load your garage. Please try again later.
    </EmptyState>
    <div v-else-if="cars.length" class="card-grid">
      <GarageCarCard v-for="car in cars" :key="car.id" :car="car" />
    </div>
    <EmptyState v-else :icon="Warehouse" title="Your garage is empty">
      Add your first car above to keep its service history and get reminders.
    </EmptyState>
  </section>
</template>

<style scoped>
.garage__alert {
  margin-top: var(--space-3);
}

/* the button lines up with the bottom of the two fields */
.garage__add {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
  align-items: end;
  gap: var(--space-3);
  max-width: 860px;
  margin-block: var(--space-6) var(--space-8);
}
</style>
