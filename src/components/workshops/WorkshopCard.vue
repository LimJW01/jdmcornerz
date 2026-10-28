<script setup>
import { RouterLink } from 'vue-router'
import { BadgeCheck, MapPin, Wrench } from 'lucide-vue-next'
import BaseButton from '@/components/common/BaseButton.vue'
import BaseTag from '@/components/common/BaseTag.vue'
import StarRating from '@/components/reviews/StarRating.vue'

defineProps({
  workshop: { type: Object, required: true },
})
</script>

<template>
  <article class="workshop-card">
    <h3>
      <RouterLink :to="{ name: 'workshop-detail', params: { id: workshop.id } }">
        {{ workshop.name }}
      </RouterLink>
    </h3>
    <div class="workshop-card__meta">
      <MapPin :size="14" /> {{ workshop.area }}, {{ workshop.state }}<br />
      <template v-if="workshop.reviewCount > 0">
        <StarRating :value="workshop.rating" /> {{ workshop.rating.toFixed(1) }} ({{
          workshop.reviewCount
        }}
        {{ workshop.reviewCount === 1 ? 'review' : 'reviews' }})
      </template>
      <template v-else>No reviews yet</template>
      <template v-if="workshop.verified">
        <br />
        <span class="workshop-card__verified"><BadgeCheck :size="14" /> Verified workshop</span>
      </template>
    </div>
    <p>{{ workshop.description }}</p>
    <BaseTag v-for="brand in workshop.brands" :key="brand" tone="blue">{{ brand }}</BaseTag>
    <BaseTag v-for="specialty in workshop.specialties" :key="specialty" tone="teal">
      <Wrench :size="11" /> {{ specialty }}
    </BaseTag>
    <br />
    <BaseButton :to="{ name: 'book-workshop', params: { id: workshop.id } }">
      Book appointment
    </BaseButton>
    <BaseButton :to="{ name: 'workshop-detail', params: { id: workshop.id } }" variant="ghost">
      Reviews
    </BaseButton>
  </article>
</template>

<style scoped>
.workshop-card {
  background: var(--color-card);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-card);
  padding: 14px;
}

h3 {
  margin: 0 0 var(--space-1);
  font-size: 17px;
}

h3 a {
  text-decoration: none;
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
