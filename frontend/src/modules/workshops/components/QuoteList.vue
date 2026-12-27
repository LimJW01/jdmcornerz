<script setup>
import { RouterLink } from 'vue-router'
import BaseButton from '@/shared/components/BaseButton.vue'
import RatingSummary from '@/modules/reviews/components/RatingSummary.vue'
import { formatPrice } from '@/shared/utils/format'
import { t } from '@/shared/composables/useLanguage'

// The quotes an owner got for one job, side by side to compare, each with a button to book it.
defineProps({
  request: { type: Object, required: true },
})
</script>

<template>
  <ul class="quote-list">
    <li v-for="quote in request.quotes" :key="quote.id" class="quote-list__row">
      <strong class="price price--large">{{ formatPrice(quote.price) }}</strong>
      <div class="quote-list__words">
        <RouterLink :to="{ name: 'workshop-detail', params: { id: quote.workshopId } }">
          {{ quote.workshop.name }}
        </RouterLink>
        <p class="form-hint">
          {{ quote.workshop.area }}, {{ t(quote.workshop.state) }} ·
          <RatingSummary :rating="quote.workshop.rating ?? 0" :count="quote.workshop.reviewCount" />
        </p>
        <p>{{ quote.message }}</p>
      </div>
      <BaseButton
        v-if="request.status === 'open'"
        :to="{
          name: 'book-workshop',
          params: { id: quote.workshopId },
          query: { quote: request.id },
        }"
      >
        {{ t('Book this quote') }}
      </BaseButton>
    </li>
  </ul>
</template>

<style scoped>
.quote-list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.quote-list__row {
  display: grid;
  grid-template-columns: 150px minmax(0, 1fr) auto;
  gap: var(--space-2) var(--space-6);
  align-items: center;
  padding: var(--space-4) 0;
  border-top: 1px solid var(--color-border);
}

.quote-list__row:last-child {
  padding-bottom: 0;
}

.quote-list__words {
  overflow-wrap: anywhere;
}

.quote-list__words a {
  font-weight: 600;
}

.quote-list__words p {
  margin: 2px 0 0;
}

@media (max-width: 640px) {
  .quote-list__row {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
