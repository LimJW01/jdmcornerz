<script setup>
import BaseButton from '@/components/common/BaseButton.vue'
import BaseTag from '@/components/common/BaseTag.vue'
import { notifyComingSoon } from '@/utils/prototype'

defineProps({
  workshop: { type: Object, required: true },
})
</script>

<template>
  <article class="workshop-card">
    <h3>{{ workshop.name }}</h3>
    <div class="workshop-card__meta">
      📍 {{ workshop.area }}, {{ workshop.state }} · ⭐ {{ workshop.rating }} ({{
        workshop.reviewCount
      }}
      reviews)
      <template v-if="workshop.verified">
        <br />
        <span class="workshop-card__verified">✔ Verified workshop</span>
      </template>
    </div>
    <p>{{ workshop.description }}</p>
    <BaseTag v-for="brand in workshop.brands" :key="brand">{{ brand }}</BaseTag>
    <BaseTag v-for="specialty in workshop.specialties" :key="specialty">🔧 {{ specialty }}</BaseTag>
    <br />
    <BaseButton
      @click="notifyComingSoon(`a quote request form for ${workshop.name} will open here.`)"
    >
      Request quote
    </BaseButton>
  </article>
</template>

<style scoped>
.workshop-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: 14px;
}

h3 {
  margin: 0 0 var(--space-1);
  font-size: 17px;
}

.workshop-card__meta {
  color: var(--color-text-muted);
  font-size: 13px;
  margin-bottom: var(--space-2);
}

.workshop-card__verified {
  color: var(--color-success);
  font-size: 12px;
  font-weight: 700;
}
</style>
