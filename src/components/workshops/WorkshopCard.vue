<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { BadgeCheck, MapPin, Wrench } from 'lucide-vue-next'
import BaseButton from '@/components/common/BaseButton.vue'
import BaseCard from '@/components/common/BaseCard.vue'
import BaseTag from '@/components/common/BaseTag.vue'
import CardMedia from '@/components/common/CardMedia.vue'
import ListedBy from '@/components/common/ListedBy.vue'
import { toInitials } from '@/utils/format'
import { listedByWorkshop } from '@/utils/listedBy'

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

    <h3 class="card-title">
      <RouterLink :to="detailRoute">{{ workshop.name }}</RouterLink>
    </h3>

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

    <ListedBy class="workshop-card__manager" compact v-bind="listedByWorkshop(workshop)" />

    <template #footer>
      <BaseButton :to="bookRoute">Book appointment</BaseButton>
      <BaseButton :to="detailRoute" variant="ghost">Reviews</BaseButton>
    </template>
  </BaseCard>
</template>

<style scoped>
.workshop-tags {
  margin-top: var(--space-1);
}

.workshop-card__manager {
  margin-top: auto;
}
</style>
