<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { BadgeCheck, MapPin, Wrench } from 'lucide-vue-next'
import BaseButton from '@/components/common/BaseButton.vue'
import BaseCard from '@/components/common/BaseCard.vue'
import BaseTag from '@/components/common/BaseTag.vue'
import CardMedia from '@/components/common/CardMedia.vue'
import StarRating from '@/components/reviews/StarRating.vue'

const props = defineProps({
  workshop: { type: Object, required: true },
})

// A monogram from the first two words, e.g. "Rotary Garage KL" -> "RG".
const initials = computed(() =>
  props.workshop.name
    .split(/\s+/)
    .filter((word) => /[a-z0-9]/i.test(word))
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase(),
)

const detailRoute = computed(() => ({ name: 'workshop-detail', params: { id: props.workshop.id } }))
const bookRoute = computed(() => ({ name: 'book-workshop', params: { id: props.workshop.id } }))
</script>

<template>
  <BaseCard>
    <template #media>
      <CardMedia
        :tone="workshop.id"
        :icon="Wrench"
        :monogram="initials"
        :badge="workshop.verified ? 'Verified' : ''"
        :badge-icon="BadgeCheck"
      />
    </template>

    <h3 class="workshop-name">
      <RouterLink :to="detailRoute">{{ workshop.name }}</RouterLink>
    </h3>

    <div class="workshop-meta">
      <span><MapPin :size="14" /> {{ workshop.area }}, {{ workshop.state }}</span>
      <span v-if="workshop.reviewCount > 0" class="workshop-meta__rating">
        <StarRating :value="workshop.rating" />
        <strong>{{ workshop.rating.toFixed(1) }}</strong>
        <span
          >({{ workshop.reviewCount }}
          {{ workshop.reviewCount === 1 ? 'review' : 'reviews' }})</span
        >
      </span>
      <span v-else>No reviews yet</span>
    </div>

    <p class="workshop-description">{{ workshop.description }}</p>

    <div class="workshop-tags">
      <BaseTag v-for="brand in workshop.brands" :key="brand" tone="blue">{{ brand }}</BaseTag>
      <BaseTag v-for="specialty in workshop.specialties" :key="specialty" tone="teal">
        {{ specialty }}
      </BaseTag>
    </div>

    <template #footer>
      <BaseButton :to="bookRoute">Book appointment</BaseButton>
      <BaseButton :to="detailRoute" variant="ghost">Reviews</BaseButton>
    </template>
  </BaseCard>
</template>

<style scoped>
.workshop-name {
  margin: 0;
  font-size: 18px;
}

.workshop-name a {
  text-decoration: none;
}

.workshop-name a:hover {
  color: var(--color-accent);
}

.workshop-meta {
  display: flex;
  flex-direction: column;
  gap: 3px;
  color: var(--color-text-muted);
  font-size: 13px;
}

.workshop-meta__rating {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 5px;
}

.workshop-meta__rating strong {
  color: var(--color-text);
}

/* Always two lines tall, so every card lines up whatever the description length. */
.workshop-description {
  margin: 0;
  min-height: 3em;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  font-size: 14px;
  line-height: 1.5;
}

.workshop-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: var(--space-1);
}

.workshop-tags :deep(.base-tag) {
  margin: 0;
}
</style>
