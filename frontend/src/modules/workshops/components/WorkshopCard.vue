<script setup>
import { computed } from 'vue'
import BaseButton from '@/shared/components/BaseButton.vue'
import BusinessCard from '@/shared/components/BusinessCard.vue'
import { PHOTO_BUCKETS } from '@backend/shared/storageBuckets'
import { getPhotoUrl } from '@backend/shared/photoService'
import { workshopLook } from '@/modules/workshops/constants/workshops'

// One workshop in the workshops list, with buttons to book or read its reviews. Until it has a photo
// of its shopfront, its main specialty stands in, with the car part that goes with it.

const props = defineProps({
  workshop: { type: Object, required: true },
})

const detailRoute = computed(() => ({ name: 'workshop-detail', params: { id: props.workshop.id } }))
const bookRoute = computed(() => ({ name: 'book-workshop', params: { id: props.workshop.id } }))

const photoUrl = computed(() =>
  props.workshop.photoPaths.length
    ? getPhotoUrl(PHOTO_BUCKETS.workshops, props.workshop.photoPaths[0])
    : null,
)
const look = computed(() => workshopLook(props.workshop))
// the specialty that is already on the stand-in
const shown = computed(() => (photoUrl.value ? undefined : look.value.main))
const facts = computed(() => [
  { label: 'Cars', value: props.workshop.brands.join(', ') },
  {
    label: shown.value ? 'Also does' : 'Does',
    value: props.workshop.specialties.filter((name) => name !== shown.value).join(', '),
  },
])
</script>

<template>
  <BusinessCard
    :business="workshop"
    :to="detailRoute"
    :photo-url="photoUrl"
    :part="look.part"
    :label="look.main"
    :facts="facts"
  >
    <template #footer>
      <BaseButton :to="bookRoute">Book appointment</BaseButton>
      <BaseButton :to="detailRoute" variant="ghost">Reviews</BaseButton>
    </template>
  </BusinessCard>
</template>
