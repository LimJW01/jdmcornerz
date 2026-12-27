<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import {
  ArrowLeft,
  BookCheck,
  ClipboardList,
  Trash2,
  SearchX,
  TriangleAlert,
} from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import BaseDatePicker from '@/shared/components/BaseDatePicker.vue'
import EmptyState from '@/shared/components/EmptyState.vue'
import LoadingSkeleton from '@/shared/components/LoadingSkeleton.vue'
import StatusBadge from '@/shared/components/StatusBadge.vue'
import RenewalCard from '@/modules/garage/components/RenewalCard.vue'
import ServiceRecordForm from '@/modules/garage/components/ServiceRecordForm.vue'
import ServiceRecordList from '@/modules/garage/components/ServiceRecordList.vue'
import { useAsyncData } from '@/shared/composables/useAsyncData'
import { refreshGarageReminders } from '@/modules/notifications/composables/useNotifications'
import { usePageTitle } from '@/shared/composables/usePageTitle'
import { askConfirm } from '@/shared/composables/useConfirm'
import { useRowAction } from '@/shared/composables/useRowAction'
import { showToast } from '@/shared/composables/useToast'
import { RENEWAL_KINDS } from '@/modules/garage/constants/garage'
import { reportError } from '@backend/shared/errorReportService'
import {
  deleteGarageCar,
  fetchGarageCarById,
  updateGarageCar,
} from '@backend/garage/garageCarService'
import {
  createGarageRenewal,
  deleteGarageRenewal,
  fetchGarageRenewals,
} from '@backend/garage/garageRenewalService'
import {
  createGarageServiceRecord,
  deleteGarageServiceRecord,
  fetchGarageServiceRecords,
} from '@backend/garage/garageServiceRecordService'
import { formatDate } from '@/shared/utils/format'
import { t } from '@/shared/composables/useLanguage'
import { getReminderStatus } from '@/modules/garage/utils/reminders'

// One car in My garage: road tax and insurance (with renewals), its details and next service date,
// and its service and modification log.

const route = useRoute()
const router = useRouter()
const carId = Number(route.params.id)

const { data: car, loading, error } = useAsyncData(() => fetchGarageCarById(carId), null)
const { data: records } = useAsyncData(() => fetchGarageServiceRecords(carId))
const { data: renewals } = useAsyncData(() => fetchGarageRenewals(carId))
usePageTitle(() => car.value?.name)

// ---------- Car details & next service ----------
// (The road tax and insurance dates are set by recording a renewal, see below.)
const details = reactive({ name: '', note: '', nextServiceDate: '' })

// Fill the form once, when the car has loaded: recording a renewal reloads the car, and that must
// not undo what is being typed here.
watch(
  car,
  (loaded) => {
    if (!loaded) return
    details.name = loaded.name
    details.note = loaded.note
    details.nextServiceDate = loaded.nextServiceDate ?? ''
  },
  { once: true },
)

const savingDetails = ref(false)
const detailsError = ref('')

async function saveDetails() {
  detailsError.value = ''
  savingDetails.value = true
  try {
    await updateGarageCar(carId, {
      name: details.name.trim(),
      note: details.note.trim(),
      nextServiceDate: details.nextServiceDate,
    })
    car.value = await fetchGarageCarById(carId)
    refreshGarageReminders()
    showToast(t('Details saved'))
  } catch (err) {
    reportError(err, 'GarageCarDetailView: saveDetails')
    detailsError.value = t('Could not save. Please try again.')
  } finally {
    savingDetails.value = false
  }
}

// ---------- Road tax & insurance ----------
// Recording a renewal moves the car's expiry date (the database does it), so both are reloaded.
const renewalCards = {}
const renewingKind = ref('')

const renewalsByKind = computed(() =>
  Object.fromEntries(
    Object.keys(RENEWAL_KINDS).map((kind) => [kind, renewals.value.filter((r) => r.kind === kind)]),
  ),
)

async function reloadCarAndRenewals() {
  ;[car.value, renewals.value] = await Promise.all([
    fetchGarageCarById(carId),
    fetchGarageRenewals(carId),
  ])
  refreshGarageReminders() // the bell's "Needs attention" list follows the new date
}

async function saveRenewal(fields) {
  renewingKind.value = fields.kind
  try {
    await createGarageRenewal(carId, fields)
    await reloadCarAndRenewals()
    renewalCards[fields.kind].close()
    showToast(
      t('{label} valid until {date}', {
        label: RENEWAL_KINDS[fields.kind].label,
        date: formatDate(fields.validUntil),
      }),
    )
  } catch (err) {
    reportError(err, 'GarageCarDetailView: saveRenewal')
    showToast(t('Could not save the renewal. Please check the dates and try again.'), 'error')
  } finally {
    renewingKind.value = ''
  }
}

const { busyId: busyRenewalId, run: runRenewalAction } = useRowAction(reloadCarAndRenewals)

async function removeRenewal(renewal) {
  const confirmed = await askConfirm({
    title: t('Remove this renewal?'),
    message: t(
      'The renewal valid until {date} is removed, and the expiry date goes back to what it was before it.',
      { date: formatDate(renewal.validUntil) },
    ),
    confirmLabel: t('Remove'),
  })
  if (!confirmed) return
  runRenewalAction(renewal, () => deleteGarageRenewal(renewal.id), t('Renewal removed'))
}

async function handleRemoveCar() {
  const confirmed = await askConfirm({
    title: t('Remove {name}?', { name: car.value.name }),
    message: t(
      'Its service log, reminders and Car Passport are removed too, with the work your workshops confirmed. This cannot be undone.',
    ),
    confirmLabel: t('Remove car'),
  })
  if (!confirmed) return
  try {
    await deleteGarageCar(carId)
    refreshGarageReminders()
    showToast(t('Car removed from your garage'))
    router.push({ name: 'garage' })
  } catch (err) {
    reportError(err, 'GarageCarDetailView: handleRemoveCar')
    showToast(t('Could not remove the car. Please try again.'), 'error')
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
    showToast(t('Added to the service log'))
  } catch (err) {
    reportError(err, 'GarageCarDetailView: addRecord')
    recordError.value = t('Could not add this record. Please check the details and try again.')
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
    title: t('Remove this record?'),
    message: t('"{description}" will be removed from the service log.', {
      description: record.description,
    }),
    confirmLabel: t('Remove'),
  })
  if (!confirmed) return
  runRecordAction(record, () => deleteGarageServiceRecord(record.id), t('Record removed'))
}
</script>

<template>
  <section class="garage-car">
    <RouterLink :to="{ name: 'garage' }" class="back-link">
      <ArrowLeft :size="16" /> {{ t('My garage') }}
    </RouterLink>

    <LoadingSkeleton v-if="loading" layout="page" />
    <EmptyState v-else-if="error" tone="error" :icon="TriangleAlert">
      {{ t('Could not load this car. Please try again later.') }}
    </EmptyState>
    <EmptyState
      v-else-if="!car"
      :icon="SearchX"
      title-tag="h1"
      :title="t('This car is not in your garage')"
    >
      {{ t('It may have been removed.') }}
      <template #actions>
        <BaseButton :to="{ name: 'garage' }">{{ t('Back to My garage') }}</BaseButton>
      </template>
    </EmptyState>

    <template v-else>
      <div class="page-header">
        <div>
          <h1 class="name-title">{{ car.name }}</h1>
          <p class="page-subtitle">
            {{ car.note || t('Service log and reminders for this car.') }}
          </p>
        </div>
        <div class="button-row">
          <BaseButton :to="{ name: 'garage-car-passport', params: { id: carId } }">
            <BookCheck :size="16" /> {{ t('Car Passport') }}
          </BaseButton>
          <BaseButton variant="ghost" @click="handleRemoveCar">
            <Trash2 :size="15" /> {{ t('Remove car') }}
          </BaseButton>
        </div>
      </div>

      <!-- Road tax & insurance -->
      <section class="garage-car__renewals">
        <h2 class="section-title">{{ t('Road tax & insurance') }}</h2>
        <p class="form-hint">
          {{
            t(
              'Renew on the official sites, then record the new expiry date here. We will remind you 30 days before it runs out.',
            )
          }}
        </p>
        <div class="garage-car__renewal-grid open-sections">
          <RenewalCard
            v-for="(settings, kind) in RENEWAL_KINDS"
            :key="kind"
            :ref="(card) => (renewalCards[kind] = card)"
            :kind="kind"
            :expiry="car[settings.field]"
            :renewals="renewalsByKind[kind]"
            :busy="renewingKind === kind"
            :busy-renewal-id="busyRenewalId"
            @renew="saveRenewal"
            @remove="removeRenewal"
          />
        </div>
      </section>

      <div class="detail-layout open-sections">
        <!-- Details & next service -->
        <section class="surface-card panel">
          <h2 class="section-title">{{ t('Details & next service') }}</h2>
          <form class="form-stack" @submit.prevent="saveDetails">
            <div class="form-row">
              <label>
                {{ t('Car') }}
                <input v-model="details.name" type="text" required maxlength="80" />
              </label>
              <label>
                {{ t('Note') }}
                <input v-model="details.note" type="text" maxlength="120" />
              </label>
            </div>
            <label>
              <span class="title-row">
                {{ t('Next service') }}
                <StatusBadge v-bind="getReminderStatus(car.nextServiceDate)" />
              </span>
              <BaseDatePicker v-model="details.nextServiceDate" :label="t('Not set')" />
            </label>
            <p class="form-hint">{{ t('Clear the date to turn the service reminder off.') }}</p>
            <p v-if="detailsError" class="form-message form-message--error">{{ detailsError }}</p>
            <BaseButton type="submit" :loading="savingDetails">
              {{ t('Save details') }}
            </BaseButton>
          </form>
        </section>

        <!-- Service log -->
        <section class="surface-card panel">
          <h2 class="section-title">{{ t('Service log') }}</h2>
          <p class="form-hint garage-car__log-hint">
            {{
              t(
                'What you add here also shows in the Car Passport, marked as added by you and without the cost.',
              )
            }}
          </p>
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
            :title="t('No records yet')"
          >
            {{ t('Add services, repairs and mods to keep a full history of this car.') }}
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

.garage-car__log-hint {
  margin-bottom: var(--space-4);
}

.garage-car__renewals {
  margin-block: var(--space-6) var(--space-section);
}

.garage-car__renewals .section-title {
  margin-bottom: var(--space-1);
}

.garage-car__renewals .form-hint {
  margin: 0 0 var(--space-6);
}

.garage-car__renewal-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: var(--space-8) clamp(var(--space-6), 4vw, 64px);
  align-items: start;
}
</style>
