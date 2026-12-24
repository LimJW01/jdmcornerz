<script setup>
import CardMedia from '@/shared/components/CardMedia.vue'

// The cover shown instead of a photo when a car listing has none yet: its chassis code (or brand).
// Used on the car's card and on its page.
defineProps({
  car: { type: Object, required: true },
})
</script>

<template>
  <CardMedia :monogram="car.chassis || car.brand" />
</template>
