<script setup>
import { computed } from 'vue'
import BaseButton from '@/shared/components/BaseButton.vue'
import BaseCard from '@/shared/components/BaseCard.vue'
import BaseTag from '@/shared/components/BaseTag.vue'
import EntityHeading from '@/shared/components/EntityHeading.vue'
import ListedBy from '@/modules/reviews/components/ListedBy.vue'
import { listedByWorkshop } from '@/modules/reviews/utils/listedBy'
import { workshopIcon } from '@/modules/workshops/constants/workshops'

// One workshop in the workshops list, with buttons to book or read its reviews.

const props = defineProps({
  workshop: { type: Object, required: true },
})

const detailRoute = computed(() => ({ name: 'workshop-detail', params: { id: props.workshop.id } }))
const bookRoute = computed(() => ({ name: 'book-workshop', params: { id: props.workshop.id } }))
</script>

<template>
  <BaseCard>
    <!-- the tile shows the icon of the workshop's main specialty (gauge for turbo, cog for gearbox...) -->
    <EntityHeading
      :icon="workshopIcon(workshop)"
      :tone="workshop.id"
      :name="workshop.name"
      :to="detailRoute"
      :verified="workshop.verified"
      verified-label="Verified workshop"
      :location="`${workshop.area}, ${workshop.state}`"
    />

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
.workshop-tags {
  margin-top: var(--space-1);
}
</style>
