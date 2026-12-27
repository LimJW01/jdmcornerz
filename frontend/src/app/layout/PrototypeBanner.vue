<script setup>
import { TriangleAlert } from 'lucide-vue-next'
import { t } from '@/shared/composables/useLanguage'

// Reminds visitors that the site still shows sample data. Remove before launch (see ROADMAP).
</script>

<template>
  <div class="notice prototype-banner">
    <TriangleAlert :size="16" />
    {{ t('Prototype only. All workshops, prices and cars shown are made-up sample data.') }}
  </div>
</template>

<style scoped>
.prototype-banner {
  font-size: 13px;
  margin-bottom: var(--space-4);
}
</style>
