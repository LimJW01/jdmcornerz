<script setup>
import { computed } from 'vue'
import { Trash2, Wrench } from 'lucide-vue-next'
import { formatDate, formatMileage, formatPrice } from '@/shared/utils/format'
import { t } from '@/shared/composables/useLanguage'

// A car's service and modification history, newest first, with the total spent.
// Clicking the bin announces "remove"; the page does the removing.
const props = defineProps({
  records: { type: Array, required: true },
  busyId: { type: Number, default: null },
})

const emit = defineEmits(['remove'])

const totalCost = computed(() => props.records.reduce((sum, record) => sum + (record.cost ?? 0), 0))
</script>

<template>
  <div class="service-record-list">
    <ol>
      <li v-for="record in records" :key="record.id" class="service-record-list__item">
        <div>
          <strong>{{ record.description }}</strong>
          <div class="card-meta">
            <span>
              {{ formatDate(record.serviceDate) }}
              <template v-if="record.mileageKm !== null">
                · {{ formatMileage(record.mileageKm) }}</template
              >
              <template v-if="record.workshopName">
                · <Wrench :size="13" /> {{ record.workshopName }}</template
              >
            </span>
          </div>
        </div>
        <span v-if="record.cost !== null" class="service-record-list__cost">
          {{ formatPrice(record.cost) }}
        </span>
        <button
          type="button"
          class="service-record-list__remove"
          :disabled="busyId === record.id"
          :aria-label="t('Remove {description}', { description: record.description })"
          @click="emit('remove', record)"
        >
          <Trash2 :size="16" />
        </button>
      </li>
    </ol>
    <p class="service-record-list__total">
      {{ t('Total spent:') }} <strong>{{ formatPrice(totalCost) }}</strong>
    </p>
  </div>
</template>

<style scoped>
.service-record-list ol {
  list-style: none;
  margin: 0;
  padding: 0;
}

.service-record-list__item {
  display: grid;
  grid-template-columns: 1fr auto auto;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3) 0;
  border-bottom: 1px solid var(--color-border);
}

.service-record-list__cost {
  font-weight: 600;
  white-space: nowrap;
}

.service-record-list__remove {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border: 0;
  border-radius: var(--radius-sm);
  background: none;
  color: var(--color-text-muted);
  cursor: pointer;
}

.service-record-list__remove:hover:not(:disabled) {
  background: var(--color-accent-soft);
  color: var(--color-accent);
}

.service-record-list__total {
  margin: var(--space-3) 0 0;
  text-align: right;
}
</style>
