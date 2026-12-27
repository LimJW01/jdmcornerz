<script setup>
import BaseButton from '@/shared/components/BaseButton.vue'
import { useCompareCars } from '@/modules/cars/composables/useCompareCars'
import { t } from '@/shared/composables/useLanguage'

// The bar that stays at the bottom of the screen while cars are ticked to compare. Put it last on
// any page with cars that can be ticked.
const { comparedIds } = useCompareCars()
</script>

<template>
  <div v-if="comparedIds.length" class="compare-bar" role="status">
    <span v-if="comparedIds.length === 1">{{ t('1 car picked. Tick another to compare.') }}</span>
    <span v-else>{{ t('{count} cars picked', { count: comparedIds.length }) }}</span>
    <BaseButton
      v-if="comparedIds.length > 1"
      :to="{ name: 'compare-cars', query: { ids: comparedIds.join(',') } }"
    >
      {{ t('Compare') }}
    </BaseButton>
    <BaseButton variant="plain" @click="comparedIds = []">{{ t('Clear') }}</BaseButton>
  </div>
</template>

<style scoped>
.compare-bar {
  position: sticky;
  z-index: 10;
  bottom: var(--space-4);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2) var(--space-4);
  width: fit-content;
  margin: var(--space-6) auto 0;
  padding: var(--space-2) var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  box-shadow: var(--shadow-popup);
}
</style>
