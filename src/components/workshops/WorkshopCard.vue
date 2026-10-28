<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { BadgeCheck, MapPin, Wrench } from 'lucide-vue-next'
import BaseButton from '@/components/common/BaseButton.vue'
import BaseCard from '@/components/common/BaseCard.vue'
import BaseTag from '@/components/common/BaseTag.vue'
import CardMedia from '@/components/common/CardMedia.vue'
import RatingSummary from '@/components/reviews/RatingSummary.vue'
import { toInitials } from '@/utils/format'

// One workshop in the workshops list, with buttons to book or read its reviews.

const props = defineProps({
  workshop: { type: Object, required: true },
})

const initials = computed(() => toInitials(props.workshop.name))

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
      <RatingSummary :rating="workshop.rating" :count="workshop.reviewCount" />
    </div>

    <p class="workshop-description">{{ workshop.description }}</p>

    <div class="workshop-tags tag-row">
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
  margin-top: var(--space-1);
}
</style>
