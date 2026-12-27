<script setup>
import { reactive } from 'vue'
import { BadgeCheck } from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import BaseSelect from '@/shared/components/BaseSelect.vue'
import { askConfirm } from '@/shared/composables/useConfirm'
import { useAsyncData } from '@/shared/composables/useAsyncData'
import { useRowAction } from '@/shared/composables/useRowAction'
import { formatDate } from '@/shared/utils/format'
import { t } from '@/shared/composables/useLanguage'
import {
  addPassportEntryToCar,
  deletePassportEntry,
  fetchWaitingPassportEntries,
} from '@backend/garage/passportEntryService'

// Work a workshop confirmed that could not be matched to a car in My garage: the owner picks the car
// whose Car Passport it belongs in. Shows nothing when there is none.
const props = defineProps({
  cars: { type: Array, required: true },
})

const { data: entries, reload } = useAsyncData(fetchWaitingPassportEntries)
const { busyId, run } = useRowAction(reload)

const chosenCarIds = reactive({}) // by entry id

function handleAdd(entry) {
  const car = props.cars.find(({ id }) => id === chosenCarIds[entry.id])
  run(
    entry,
    () => addPassportEntryToCar(entry.id, car.id),
    t('Added to the Car Passport of {car}', { car: car.name }),
  )
}

async function handleRemove(entry) {
  const confirmed = await askConfirm({
    title: t('Remove this record?'),
    message: t('What {workshop} confirmed is deleted for good, with its photos.', {
      workshop: entry.workshopName,
    }),
    confirmLabel: t('Remove'),
  })
  if (confirmed) run(entry, () => deletePassportEntry(entry.id), t('Record removed'))
}
</script>

<template>
  <section v-if="entries.length" class="waiting-entries surface-card panel">
    <h2 class="section-title">{{ t('Which car was this?') }}</h2>
    <p class="form-hint">
      {{ t('A workshop confirmed this work. Choose the car to add it to its Car Passport.') }}
      <template v-if="!cars.length">{{ t('Add the car to your garage below first.') }}</template>
    </p>
    <form
      v-for="entry in entries"
      :key="entry.id"
      class="waiting-entries__row"
      @submit.prevent="handleAdd(entry)"
    >
      <div class="waiting-entries__work">
        <strong>{{ entry.workDone }}</strong>
        <small>
          <BadgeCheck :size="14" /> {{ entry.workshopName }}, {{ formatDate(entry.serviceDate) }},
          {{ t('booked as “{car}”', { car: entry.carName }) }}
        </small>
      </div>
      <BaseSelect
        v-if="cars.length"
        v-model="chosenCarIds[entry.id]"
        :label="t('Choose the car')"
        :options="cars.map((car) => ({ value: car.id, label: car.name }))"
        :allow-empty="false"
        required
      />
      <div class="button-row">
        <BaseButton v-if="cars.length" type="submit" :loading="busyId === entry.id">{{
          t('Add')
        }}</BaseButton>
        <BaseButton variant="plain" :disabled="busyId === entry.id" @click="handleRemove(entry)">
          {{ t('Remove') }}
        </BaseButton>
      </div>
    </form>
  </section>
</template>

<style scoped>
.waiting-entries {
  margin-top: var(--space-6);
}

.waiting-entries .section-title {
  margin-bottom: var(--space-1);
}

.waiting-entries__row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 260px) auto;
  align-items: center;
  gap: var(--space-3) var(--space-4);
  margin-top: var(--space-4);
  padding-top: var(--space-4);
  border-top: 1px solid var(--color-border);
}

.waiting-entries__work {
  overflow-wrap: anywhere;
}

.waiting-entries__work small {
  display: block;
  color: var(--color-text-muted);
}

@media (max-width: 760px) {
  .waiting-entries__row {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
