<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { BadgeCheck, MapPin } from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import BaseCard from '@/shared/components/BaseCard.vue'
import BaseTag from '@/shared/components/BaseTag.vue'
import ListedBy from '@/modules/reviews/components/ListedBy.vue'
import { listedByWorkshop } from '@/modules/reviews/utils/listedBy'

// One workshop in the workshops list, with buttons to book or read its reviews.

const props = defineProps({
  workshop: { type: Object, required: true },
})

const detailRoute = computed(() => ({ name: 'workshop-detail', params: { id: props.workshop.id } }))
const bookRoute = computed(() => ({ name: 'book-workshop', params: { id: props.workshop.id } }))
</script>

<template>
  <BaseCard>
    <!-- No coloured header: the name leads, with "Verified" right beside it -->
    <div class="title-row">
      <h3 class="card-title">
        <RouterLink :to="detailRoute">{{ workshop.name }}</RouterLink>
      </h3>
      <BaseTag v-if="workshop.verified" tone="teal" class="workshop-card__verified">
        <BadgeCheck :size="13" /> Verified
      </BaseTag>
    </div>

    <p class="card-meta">
      <span><MapPin :size="14" /> {{ workshop.area }}, {{ workshop.state }}</span>
    </p>

    <p class="two-lines">{{ workshop.description }}</p>

    <div class="workshop-tags tag-row">
      <BaseTag v-for="brand in workshop.brands" :key="brand" tone="blue">{{ brand }}</BaseTag>
      <BaseTag v-for="specialty in workshop.specialties" :key="specialty" tone="teal">
        {{ specialty }}
      </BaseTag>
    </div>

    <ListedBy compact v-bind="listedByWorkshop(workshop)" />

    <template #footer>
      <BaseButton :to="bookRoute">Book appointment</BaseButton>
      <BaseButton :to="detailRoute" variant="ghost">Reviews</BaseButton>
    </template>
  </BaseCard>
</template>

<style scoped>
.workshop-card__verified {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  gap: 4px;
  border-radius: var(--radius-pill);
}

.workshop-tags {
  margin-top: var(--space-1);
}
</style>
