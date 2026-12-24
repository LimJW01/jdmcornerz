<script setup>
import { computed } from 'vue'
import CarOutline from '@/shared/art/CarOutline.vue'
import PartDrawing from '@/shared/art/PartDrawing.vue'
import CardMedia from '@/shared/components/CardMedia.vue'
import { legendCarFor } from '@/shared/art/legendCarShapes'
import { PART_CATEGORIES } from '@/modules/parts/constants/parts'

// The cover shown instead of a photo when a part listing has none yet: a drawing of that kind of
// part, its chassis code and grade. Used on the part's card and on its page.
const props = defineProps({
  part: { type: Object, required: true },
})

const halfCutModel = computed(() =>
  props.part.category === 'half_cut' ? legendCarFor(props.part.chassis) : undefined,
)
const drawing = computed(
  () => PART_CATEGORIES.find((category) => category.value === props.part.category).drawing,
)
</script>

<template>
  <CardMedia
    :monogram="part.chassis || part.brand"
    :badge="part.grade.replace('Auction grade', 'Grade')"
  >
    <CarOutline v-if="halfCutModel" :model="halfCutModel" half />
    <PartDrawing v-else :name="drawing" />
  </CardMedia>
</template>
