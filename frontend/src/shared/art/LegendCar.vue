<script setup>
import { LEGEND_CARS } from '@/shared/art/legendCars'

// The photo of one of the four signature cars, standing on a dark floor. Meant for a dark
// background (.car-studio, CardMedia with `dark`, PageHero).
defineProps({
  model: { type: String, required: true, validator: (v) => v in LEGEND_CARS },
})
</script>

<template>
  <span class="legend-car" aria-hidden="true">
    <img :src="LEGEND_CARS[model].photo" alt="" />
  </span>
</template>

<style scoped>
.legend-car {
  position: relative;
  display: block;
}

/* its shadow on the floor */
.legend-car::before {
  content: '';
  position: absolute;
  right: 1%;
  bottom: -3%;
  left: 1%;
  height: 42%;
  background: radial-gradient(50% 50% at 50% 50%, rgb(0 0 0 / 0.85), transparent);
}

.legend-car img {
  position: relative;
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
}
</style>
