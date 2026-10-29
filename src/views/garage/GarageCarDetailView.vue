<script setup>
import { reactive, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { ArrowLeft, ClipboardList, Trash2, TriangleAlert } from 'lucide-vue-next'
import BaseButton from '@/components/common/BaseButton.vue'
import BaseDatePicker from '@/components/common/BaseDatePicker.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import LoadingSkeleton from '@/components/common/LoadingSkeleton.vue'
import StatusBadge from '@/components/common/StatusBadge.vue'
import ServiceRecordForm from '@/components/garage/ServiceRecordForm.vue'
import ServiceRecordList from '@/components/garage/ServiceRecordList.vue'
import { useAsyncData } from '@/composables/useAsyncData'
import { usePageTitle } from '@/composables/usePageTitle'
import { askConfirm } from '@/composables/useConfirm'
import { useRowAction } from '@/composables/useRowAction'
import { showToast } from '@/composables/useToast'
import { GARAGE_REMINDERS } from '@/constants/garage'
import { reportError } from '@/services/errorReportService'
import {
  createGarageServiceRecord,
  deleteGarageCar,
  deleteGarageServiceRecord,
  fetchGarageCarById,
  fetchGarageServiceRecords,
  updateGarageCar,
} from '@/services/garageService'
import { getReminderStatus } from '@/utils/reminders'

// One car in My garage: its details and reminder dates (road tax, insurance, next service),
// and its service and modification log.

const route = useRoute()
const router = useRouter()
const carId = Number(route.params.id)

const { data: car, loading, error } = useAsyncData(() => fetchGarageCarById(carId), null)
const { data: records } = useAsyncData(() => fetchGarageServiceRecords(carId))
usePageTitle(() => car.value?.name)

// ---------- Car details & reminders ----------
const details = reactive({
  name: '',
  note: '',
  roadTaxExpiry: '',
  insuranceExpiry: '',
  nextServiceDate: '',
})

// Fill the form once the car has loaded (a date that is not set becomes an empty field).
watch(car, (loaded) => {
  if (!loaded) return
  details.name = loaded.name
  details.note = loaded.note
  for (const { field } of GARAGE_REMINDERS) details[field] = loaded[field] ?? ''
})

const savingDetails = ref(false)
const detailsError = ref('')

async function saveDetails() {
  detailsError.value = ''
  savingDetails.value = true
  try {
    await updateGarageCar(carId, {
      ...details,
      name: details.name.trim(),
      note: details.note.trim(),
    })
    car.value = await fetchGarageCarById(carId)
    showToast('Details saved')
  } catch (err) {
    reportError(err, 'GarageCarDetailView: saveDetails')
    detailsError.value = 'Could not save. Please try again.'
  } finally {
    savingDetails.value = false
  }
}

async function handleRemoveCar() {
  const confirmed = await askConfirm({
    title: `Remove ${car.value.name}?`,
    message: 'Its whole service log and reminders are removed too. This cannot be undone.',
    confirmLabel: 'Remove car',
  })
  if (!confirmed) return
  try {
    await deleteGarageCar(carId)
    showToast('Car removed from your garage')
    router.push({ name: 'garage' })
  } catch (err) {
    reportError(err, 'GarageCarDetailView: handleRemoveCar')
    showToast('Could not remove the car. Please try again.', 'error')
  }
}

// ---------- Service log ----------
const recordForm = ref(null)
const addingRecord = ref(false)
const recordError = ref('')

async function addRecord(fields) {
  recordError.value = ''
  addingRecord.value = true
  try {
    await createGarageServiceRecord(carId, fields)
    records.value = await fetchGarageServiceRecords(carId)
    recordForm.value.reset()
    showToast('Added to the service log')
  } catch (err) {
    reportError(err, 'GarageCarDetailView: addRecord')
    recordError.value = 'Could not add this record. Please check the details and try again.'
  } finally {
    addingRecord.value = false
  }
}

// After removing a record, reload the log.
const { busyId: busyRecordId, run: runRecordAction } = useRowAction(async () => {
  records.value = await fetchGarageServiceRecords(carId)
})

async function removeRecord(record) {
  const confirmed = await askConfirm({
    title: 'Remove this record?',
    message: `"${record.description}" will be removed from the service log.`,
    confirmLabel: 'Remove',
  })
  if (!confirmed) return
  runRecordAction(record, () => deleteGarageServiceRecord(record.id), 'Record removed')
}
</script>

<template>
  <section class="garage-car">
    <RouterLink :to="{ name: 'garage' }" class="back-link">
      <ArrowLeft :size="16" /> My garage
    </RouterLink>

    <LoadingSkeleton v-if="loading" layout="page" />
    <EmptyState v-else-if="error" tone="error" :icon="TriangleAlert">
      Could not load this car. Please try again later.
    </EmptyState>
    <EmptyState v-else-if="!car">This car is not in your garage.</EmptyState>

    <template v-else>
      <div class="page-header">
        <div>
          <h1>{{ car.name }}</h1>
          <p class="page-subtitle">{{ car.note || 'Service log and reminders for this car.' }}</p>
        </div>
        <BaseButton variant="ghost" @click="handleRemoveCar">
          <Trash2 :size="15" /> Remove car
        </BaseButton>
      </div>

      <div class="detail-layout">
        <!-- Details & reminders -->
        <section class="glass-card panel">
          <h2 class="section-title">Details &amp; reminders</h2>
          <form class="form-stack" @submit.prevent="saveDetails">
            <div class="form-row">
              <label>
                Car
                <input v-model="details.name" type="text" required maxlength="80" />
              </label>
              <label>
                Note
                <input v-model="details.note" type="text" maxlength="120" />
              </label>
            </div>
            <label v-for="reminder in GARAGE_REMINDERS" :key="reminder.field">
              <span class="title-row">
                {{ reminder.label }}
                <StatusBadge v-bind="getReminderStatus(car[reminder.field])" />
              </span>
              <BaseDatePicker v-model="details[reminder.field]" label="Not set" />
            </label>
            <p class="form-hint">Clear a date to turn that reminder off.</p>
            <p v-if="detailsError" class="form-message form-message--error">{{ detailsError }}</p>
            <BaseButton type="submit" :loading="savingDetails"> Save details </BaseButton>
          </form>
        </section>

        <!-- Service log -->
        <section class="glass-card panel">
          <h2 class="section-title">Service log</h2>
          <ServiceRecordForm ref="recordForm" :busy="addingRecord" @submit="addRecord" />
          <p v-if="recordError" class="form-message form-message--error">{{ recordError }}</p>

          <ServiceRecordList
            v-if="records.length"
            class="garage-car__records"
            :records="records"
            :busy-id="busyRecordId"
            @remove="removeRecord"
          />
          <EmptyState
            v-else
            class="garage-car__records"
            :icon="ClipboardList"
            title="No records yet"
          >
            Add services, repairs and mods to keep a full history of this car.
          </EmptyState>
        </section>
      </div>
    </template>
  </section>
</template>

<style scoped>
.garage-car__records {
  margin-top: var(--space-4);
}
</style>
