<script setup>
import PartRender from '@/shared/art/PartRender.vue'
import CardMedia from '@/shared/components/CardMedia.vue'

// The cover shown instead of a photo when a car listing has none yet: its chassis code (or brand)
// with a wheel. Never a picture of the model, which could be taken for the car itself. Used on its
// card and its page.
defineProps({
  car: { type: Object, required: true },
})
</script>

<template>
  <CardMedia :monogram="car.chassis || car.brand" dark>
    <PartRender name="wheel" />
  </CardMedia>
</template>
