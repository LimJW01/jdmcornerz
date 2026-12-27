<script setup>
import { formatPrice } from '@/shared/utils/format'
import { t } from '@/shared/composables/useLanguage'

// A service vendor's starting price: "From RM 150 per trip", or "Ask for the price" while the
// vendor has not set one (0).
defineProps({
  vendor: { type: Object, required: true },
})
</script>

<template>
  <div class="price">
    <template v-if="vendor.priceFrom">
      <small>{{ t('From') }}</small> {{ formatPrice(vendor.priceFrom) }}
      <small v-if="vendor.priceUnit">{{ vendor.priceUnit }}</small>
    </template>
    <template v-else>{{ t('Ask for the price') }}</template>
  </div>
</template>

<style scoped>
small {
  font-family: var(--font-body);
  font-size: 13px;
  font-weight: 500;
  color: var(--color-text-muted);
}
</style>
