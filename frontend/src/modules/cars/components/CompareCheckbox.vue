<script setup>
import { useCompareCars } from '@/modules/cars/composables/useCompareCars'
import { t } from '@/shared/composables/useLanguage'

// The "Compare" tick-box of a car for sale. CompareBar shows what is ticked.
const props = defineProps({
  carId: { type: Number, required: true },
})

const { isCompared, toggleCompared } = useCompareCars()

// With the most cars already ticked, the box must not stay ticked by the browser.
function handleChange(event) {
  toggleCompared(props.carId)
  event.target.checked = isCompared(props.carId)
}
</script>

<template>
  <label class="checkbox-field compare-checkbox">
    <input type="checkbox" :checked="isCompared(carId)" @change="handleChange" />
    {{ t('Compare') }}
  </label>
</template>

<style scoped>
.compare-checkbox {
  width: fit-content;
}
</style>
