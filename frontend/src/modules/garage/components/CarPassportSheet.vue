<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { BadgeCheck, ClipboardList, Wrench } from 'lucide-vue-next'
import TranslatedText from '@/shared/components/TranslatedText.vue'
import EmptyState from '@/shared/components/EmptyState.vue'
import PhotoGallery from '@/shared/components/PhotoGallery.vue'
import SpecSheet from '@/shared/components/SpecSheet.vue'
import StatusBadge from '@/shared/components/StatusBadge.vue'
import { summarizePassport } from '@/modules/garage/utils/passport'
import { formatDate, formatMileage } from '@/shared/utils/format'
import { t } from '@/shared/composables/useLanguage'
import { PHOTO_BUCKETS } from '@backend/shared/storageBuckets'

// A Car Passport: the car's facts, then its history, newest first. Work a workshop confirmed stands
// out from what the owner added. The "entry-actions" slot adds buttons to an entry.
const props = defineProps({
  passport: { type: Object, required: true },
})

const facts = computed(() => {
  const notShared = t('Not shared')
  const { confirmed, workshops, latestMileageKm } = summarizePassport(props.passport)
  return [
    {
      label: t('Confirmed by workshops'),
      value: confirmed
        ? t('{confirmed} of {total} records', { confirmed, total: props.passport.entries.length })
        : t('None yet'),
    },
    { label: t('Workshops'), value: workshops },
    {
      label: t('Latest mileage'),
      value: latestMileageKm === null ? t('Not recorded') : formatMileage(latestMileageKm),
    },
    { label: t('Number plate'), value: props.passport.plateNumber || notShared },
    { label: t('Chassis number'), value: props.passport.chassisNumber || notShared },
    { label: t('Owner'), value: props.passport.ownerName || notShared },
  ]
})
</script>

<template>
  <div class="passport-sheet">
    <SpecSheet :items="facts" />

    <section>
      <h2>{{ t('History') }}</h2>
      <ol v-if="passport.entries.length" class="passport-sheet__entries">
        <li v-for="entry in passport.entries" :key="`${entry.isConfirmed}-${entry.id}`">
          <div class="passport-sheet__when">
            <strong>{{ formatDate(entry.serviceDate) }}</strong>
            <span v-if="entry.mileageKm !== null">{{ formatMileage(entry.mileageKm) }}</span>
          </div>
          <div class="passport-sheet__work">
            <p class="seller-text">{{ entry.description }}</p>
            <p v-if="entry.isConfirmed" class="passport-sheet__source">
              <BadgeCheck :size="16" class="passport-sheet__check" />
              <span>
                <TranslatedText :text="t('Confirmed by {workshop}')"
                  ><template #workshop
                    ><RouterLink
                      v-if="entry.workshopId"
                      :to="{ name: 'workshop-detail', params: { id: entry.workshopId } }"
                      >{{ entry.workshopName }}</RouterLink
                    >
                    <template v-else>{{ entry.workshopName }}</template></template
                  ></TranslatedText
                >
              </span>
            </p>
            <template v-else>
              <p v-if="entry.workshopName" class="passport-sheet__source">
                <Wrench :size="14" /> {{ entry.workshopName }}
              </p>
              <StatusBadge :label="t('Added by the owner')" />
            </template>
            <PhotoGallery
              v-if="entry.photoPaths.length"
              class="passport-sheet__photos"
              :bucket="PHOTO_BUCKETS.passports"
              :photo-paths="entry.photoPaths"
              :title="entry.description"
            />
            <slot name="entry-actions" :entry="entry" />
          </div>
        </li>
      </ol>
      <EmptyState v-else :icon="ClipboardList" :title="t('No records yet')">
        {{ t('Work confirmed by workshops and records added by the owner appear here.') }}
      </EmptyState>
      <p class="form-hint">
        {{
          t(
            '“Confirmed” means the workshop wrote the record itself when it finished a booking on JDM Cornerz. The owner cannot change it, but can leave records out.',
          )
        }}
      </p>
    </section>
  </div>
</template>

<style scoped>
.passport-sheet {
  display: grid;
  gap: var(--space-8);
  min-width: 0;
}

.passport-sheet h2,
.passport-sheet :deep(h2) {
  margin: 0 0 var(--space-3);
  font-size: 20px;
}

.passport-sheet__entries {
  margin: 0 0 var(--space-4);
  padding: 0;
  list-style: none;
}

.passport-sheet__entries li {
  display: grid;
  grid-template-columns: 150px minmax(0, 1fr);
  gap: var(--space-2) var(--space-6);
  padding: var(--space-4) 0;
  border-top: 1px solid var(--color-border);
}

.passport-sheet__when {
  display: grid;
  align-content: start;
  font-variant-numeric: tabular-nums;
}

.passport-sheet__when span {
  color: var(--color-text-muted);
}

.passport-sheet__work {
  display: grid;
  justify-items: start;
  gap: var(--space-2);
  overflow-wrap: anywhere;
}

.passport-sheet__source {
  display: flex;
  gap: 6px;
  margin: 0;
  font-size: 14px;
}

.passport-sheet__source svg {
  flex-shrink: 0;
  margin-top: 3px;
}

.passport-sheet__check {
  color: var(--color-success);
}

.passport-sheet__photos {
  width: min(100%, 360px);
}

@media (max-width: 560px) {
  .passport-sheet__entries li {
    grid-template-columns: minmax(0, 1fr);
  }

  .passport-sheet__when {
    display: flex;
    flex-wrap: wrap;
    gap: 0 var(--space-3);
  }
}
</style>
