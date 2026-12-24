<script setup>
import { computed } from 'vue'
import CarOutline from '@/shared/art/CarOutline.vue'
import PartDrawing from '@/shared/art/PartDrawing.vue'
import CardMedia from '@/shared/components/CardMedia.vue'
import { legendCarFor } from '@/shared/art/legendCarShapes'

// The cover shown instead of a photo when a car listing has none yet: its chassis code (or brand)
// with the car's own outline when we have it drawn, or a wheel. Used on its card and its page.
const props = defineProps({
  car: { type: Object, required: true },
})

const model = computed(() => legendCarFor(props.car.chassis))
</script>

<template>
  <CardMedia :monogram="car.chassis || car.brand">
    <CarOutline v-if="model" :model="model" />
    <PartDrawing v-else name="wheel" />
  </CardMedia>
</template>
