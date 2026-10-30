<script setup>
import { CalendarDays, CarFront } from 'lucide-vue-next'
import CardMedia from '@/shared/components/CardMedia.vue'

// The coloured cover shown instead of a photo when a car listing has none yet:
// its chassis code (or brand) and year. Used on the car's card and on its page.
defineProps({
  car: { type: Object, required: true },
})
</script>

<template>
  <CardMedia
    :tone="car.id"
    :icon="CarFront"
    :monogram="car.chassis || car.brand"
    :badge="String(car.year)"
    :badge-icon="CalendarDays"
  />
</template>
