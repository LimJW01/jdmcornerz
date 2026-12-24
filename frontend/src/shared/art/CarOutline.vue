<script setup>
import { carBodyPath, LEGEND_CARS } from '@/shared/art/legendCarShapes'

// A car from the side as a line drawing, facing right. Its wheels turn while something around it
// sets --part-motion: running (see PartDrawing.vue).
//   half   only the front half, for a half-cut
const props = defineProps({
  model: { type: String, required: true, validator: (v) => v in LEGEND_CARS },
  half: { type: Boolean, default: false },
})

const car = LEGEND_CARS[props.model]
const height = car.lengthPx * 0.33
const cut = props.half ? car.lengthPx * 0.5 : 0
const spokes = Array.from({ length: 6 }, (_, i) => (i * Math.PI) / 3)
</script>

<template>
  <!-- the shapes are drawn with y pointing up, so the drawing is flipped -->
  <svg
    class="car-outline"
    :viewBox="`${cut - 2} 0 ${car.lengthPx - cut + 4} ${height}`"
    aria-hidden="true"
  >
    <g :transform="`translate(0 ${height - 2}) scale(1 -1)`">
      <path :d="carBodyPath(car)" />
      <path v-for="window in car.windows" :key="window" :d="window" />
      <g v-for="wheel in car.wheels" :key="wheel.x">
        <circle :cx="wheel.x" :cy="wheel.h" :r="wheel.r" />
        <g class="car-outline__wheel">
          <circle :cx="wheel.x" :cy="wheel.h" :r="wheel.r * 0.68" />
          <line
            v-for="turn in spokes"
            :key="turn"
            :x1="wheel.x + Math.cos(turn) * wheel.r * 0.16"
            :y1="wheel.h + Math.sin(turn) * wheel.r * 0.16"
            :x2="wheel.x + Math.cos(turn) * wheel.r * 0.68"
            :y2="wheel.h + Math.sin(turn) * wheel.r * 0.68"
          />
          <circle :cx="wheel.x" :cy="wheel.h" :r="wheel.r * 0.16" />
        </g>
      </g>
      <path :d="`M0 0 H${car.lengthPx}`" class="car-outline__faint" />
      <path v-if="half" :d="`M${cut} 0 V${height}`" class="car-outline__faint" />
    </g>
  </svg>
</template>

<style scoped>
.car-outline {
  display: block;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.25;
  stroke-linejoin: round;
}

.car-outline * {
  vector-effect: non-scaling-stroke;
}

.car-outline__faint {
  opacity: 0.35;
}

.car-outline__wheel {
  transform-box: fill-box;
  transform-origin: center;
  animation: spin 1.6s linear infinite reverse; /* flipped drawing, so this rolls forwards */
  animation-play-state: var(--part-motion, paused);
}
</style>
