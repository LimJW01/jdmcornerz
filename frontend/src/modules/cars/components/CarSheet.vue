<script setup>
import { computed } from 'vue'
import { transmissionLabel } from '@/shared/constants/carOptions'
import { japaneseYear } from '@/modules/cars/utils/japaneseYear'
import { formatMileage } from '@/shared/utils/format'
import { t } from '@/shared/composables/useLanguage'

// Everything about a car for sale on one ruled sheet, laid out like the sheet of a Japanese car
// auction: its details, then the seller's notes.
const props = defineProps({
  car: { type: Object, required: true },
})

const facts = computed(() =>
  [
    { label: t('Chassis'), value: props.car.chassis },
    { label: t('Year'), value: `${props.car.year} / ${japaneseYear(props.car.year)}` },
    { label: t('Mileage'), value: formatMileage(props.car.mileageKm) },
    { label: t('Gearbox'), value: transmissionLabel(props.car.transmission) },
    { label: t('Location'), value: t(props.car.state) },
  ].filter(({ value }) => value),
)
</script>

<template>
  <section aria-labelledby="sheet-title">
    <h2 id="sheet-title">{{ t('Car sheet') }}</h2>
    <div class="sheet">
      <dl class="sheet__row">
        <div class="sheet__cell">
          <dt>{{ t('Lot') }}</dt>
          <dd class="sheet__figure">{{ String(car.id).padStart(4, '0') }}</dd>
        </div>
        <div class="sheet__cell sheet__cell--name">
          <dt>{{ t('Car') }}</dt>
          <dd>{{ car.brand }} {{ car.model }}</dd>
        </div>
      </dl>

      <dl class="sheet__row">
        <div v-for="{ label, value } in facts" :key="label" class="sheet__cell">
          <dt>{{ label }}</dt>
          <dd>{{ value }}</dd>
        </div>
      </dl>

      <div v-if="car.description" class="sheet__row">
        <div class="sheet__cell sheet__cell--notes">
          <h3>{{ t('Seller’s notes') }}</h3>
          <p class="seller-text">{{ car.description }}</p>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
/* Ruled like a form: every cell draws the line on its right and its bottom, and the sheet cuts off
   those at the edge. */
.sheet {
  overflow: hidden;
  border: 1.5px solid var(--color-text);
}

.sheet__row {
  display: flex;
  flex-wrap: wrap;
  margin: 0 -1px -1px 0;
}

.sheet__row + .sheet__row {
  border-top: 1px solid var(--color-text);
}

.sheet__cell {
  flex: 1 1 auto;
  min-width: 96px;
  padding: 10px 14px 12px;
  border: solid var(--color-border);
  border-width: 0 1px 1px 0;
}

.sheet__cell dt,
.sheet__cell h3 {
  margin: 0 0 4px;
  color: var(--color-text-muted);
  font-size: 13px;
  font-weight: 400;
  letter-spacing: 0;
}

.sheet__cell dd {
  margin: 0;
  font-size: 17px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
}

.sheet__cell--name {
  flex: 6 1 180px;
}

.sheet__cell .sheet__figure {
  font-family: var(--font-display);
  font-size: 17px;
  font-weight: 400;
}

.sheet__cell--notes p {
  margin: 0;
}
</style>
