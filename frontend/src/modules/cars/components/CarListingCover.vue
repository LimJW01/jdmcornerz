<script setup>
import { computed } from 'vue'
import CarTeaser from '@/shared/art/CarTeaser.vue'
import PartRender from '@/shared/art/PartRender.vue'
import CardMedia from '@/shared/components/CardMedia.vue'
import { legendCarFor } from '@/shared/art/legendCarShapes'

// The cover shown instead of a photo when a car listing has none yet: its chassis code (or brand)
// with the car itself in a dark studio when we have its shape, or a wheel. Used on its card and
// its page.
const props = defineProps({
  car: { type: Object, required: true },
})

const model = computed(() => legendCarFor(props.car.chassis))
</script>

<template>
  <CardMedia :monogram="car.chassis || car.brand" dark>
    <CarTeaser v-if="model" :model="model" />
    <PartRender v-else name="wheel" />
  </CardMedia>
</template>
