<script setup>
import { useId } from 'vue'
import { LEGEND_CARS } from '@/components/art/legendCarShapes'

// One of "The Four Kings" of JDM (R34 GT-R, A80 Supra, FD3S RX-7, NA1 NSX), side-on, facing right.
// The outline, windows and wheel positions come from legendCarShapes.js, which was extracted from
// reference photos of the real cars. Here we only add paint, glass, wheels, lights and motion.
const props = defineProps({
  model: {
    type: String,
    required: true,
    validator: (v) => Object.keys(LEGEND_CARS).includes(v),
  },
})

// Paint (bottom, middle, top of the gradient) and wheel style for each car.
const LOOKS = {
  gtr: { paint: ['#123a8a', '#1f52b8', '#4d86e8'], rim: '#d4ae5a', spokes: 12 }, // Bayside Blue, gold mesh wheels
  supra: { paint: ['#b8410a', '#e8661c', '#ff9a4d'], rim: '#d9d4c3', spokes: 5 },
  rx7: { paint: ['#b98a00', '#f2c418', '#ffe066'], rim: '#d6dbea', spokes: 5 },
  nsx: { paint: ['#8f0d1d', '#d0172b', '#ff5a68'], rim: '#d6dbea', spokes: 5 },
}

const uid = useId()
const car = LEGEND_CARS[props.model]
const look = LOOKS[props.model]

// Millimetres per photo-pixel for this car, so it ends up its real length.
const mmPerPixel = car.length / car.lengthPx

// Ground line and left margin inside the shared 5000 x 1600 mm drawing box.
const GROUND = 1520
const MARGIN = 150

const wheels = car.wheels.map((w) => ({
  ...w,
  spokes: Array.from({ length: look.spokes }, (_, i) => {
    const angle = (i * 2 * Math.PI) / look.spokes
    return { x: Math.cos(angle) * w.r * 0.58, y: Math.sin(angle) * w.r * 0.58 }
  }),
}))

// The car's length in photo pixels (the drawing below is in photo pixels).
const carLength = car.lengthPx
</script>

<template>
  <svg class="legend-car" viewBox="0 0 5000 1600" overflow="visible" aria-hidden="true">
    <defs>
      <!-- the shapes are drawn with y pointing up, so gradient stop 0 is the BOTTOM of the car -->
      <linearGradient :id="`${uid}-paint`" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" :stop-color="look.paint[0]" />
        <stop offset="55%" :stop-color="look.paint[1]" />
        <stop offset="100%" :stop-color="look.paint[2]" />
      </linearGradient>
      <linearGradient :id="`${uid}-glass`" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#10153a" />
        <stop offset="44%" stop-color="#1c2358" />
        <stop offset="50%" stop-color="#7d88d6" />
        <stop offset="56%" stop-color="#1c2358" />
        <stop offset="100%" stop-color="#2c3672" />
      </linearGradient>
      <linearGradient :id="`${uid}-beam`" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#fff6c2" stop-opacity="0.95" />
        <stop offset="100%" stop-color="#fff6c2" stop-opacity="0" />
      </linearGradient>
      <filter :id="`${uid}-soft`" x="-20%" y="-300%" width="140%" height="700%">
        <feGaussianBlur stdDeviation="4" />
      </filter>
    </defs>

    <!-- The car bobs gently. (This wrapper is animated; the one inside holds the scaled drawing.) -->
    <g class="legend-car__bob">
      <g :transform="`translate(${MARGIN} ${GROUND}) scale(${mmPerPixel} ${-mmPerPixel})`">
        <!-- shadow on the road -->
        <ellipse
          :cx="carLength / 2"
          cy="-1"
          :rx="carLength * 0.5"
          ry="7"
          fill="#000"
          opacity="0.28"
          :filter="`url(#${uid}-soft)`"
        />

        <!-- headlight beam (brighter at night) -->
        <path
          class="legend-car__beam"
          :d="`M${carLength - 3} ${car.noseH} L${carLength + 280} ${car.noseH - 40} L${carLength + 280} ${car.noseH + 45} Z`"
          :fill="`url(#${uid}-beam)`"
        />

        <!-- dark wheel wells, seen through the arches -->
        <circle
          v-for="w in wheels"
          :key="`well${w.x}`"
          :cx="w.x"
          :cy="w.h"
          :r="w.r + 3"
          fill="#0b0d1c"
        />

        <!-- the body (its outline already includes the wing, mirror and wheel arches) -->
        <path
          class="legend-car__paint"
          :d="car.body"
          :fill="`url(#${uid}-paint)`"
          fill-rule="evenodd"
        />

        <!-- windows with a reflection -->
        <path
          v-for="(window, i) in car.windows"
          :key="i"
          :d="window"
          :fill="`url(#${uid}-glass)`"
        />

        <!-- lights -->
        <rect class="legend-car__tail" x="0.5" :y="car.tailH - 9" width="4" height="7" rx="1" />
        <rect
          class="legend-car__head"
          :x="carLength - 7"
          :y="car.noseH - 1"
          width="6"
          height="5"
          rx="1.5"
        />

        <!-- wheels -->
        <g v-for="w in wheels" :key="`w${w.x}`">
          <circle :cx="w.x" :cy="w.h" :r="w.r" fill="#0d0f1f" />
          <circle :cx="w.x" :cy="w.h" :r="w.r * 0.66" fill="#262a40" />
          <g class="legend-car__wheel">
            <circle
              :cx="w.x"
              :cy="w.h"
              :r="w.r * 0.66"
              fill="none"
              :stroke="look.rim"
              :stroke-width="w.r * 0.08"
            />
            <line
              v-for="(s, i) in w.spokes"
              :key="i"
              :x1="w.x"
              :y1="w.h"
              :x2="w.x + s.x"
              :y2="w.h + s.y"
              :stroke="look.rim"
              :stroke-width="look.spokes > 7 ? w.r * 0.05 : w.r * 0.13"
              stroke-linecap="round"
            />
          </g>
          <circle :cx="w.x" :cy="w.h" :r="w.r * 0.14" :fill="look.rim" />
        </g>
      </g>
    </g>
  </svg>
</template>

<style scoped>
.legend-car {
  display: block;
  width: 100%;
  height: auto;
}

/* a thin rim of light around the paint: soft white by day, neon at night */
.legend-car__paint {
  stroke: var(--scene-car-edge);
  stroke-width: 1;
  stroke-linejoin: round;
  vector-effect: non-scaling-stroke;
}

[data-theme='dark'] .legend-car__paint {
  filter: brightness(0.8);
}

.legend-car__tail {
  fill: #ff2d45;
  filter: drop-shadow(0 0 2px #ff2d45);
}

.legend-car__head {
  fill: #fff6c2;
  filter: drop-shadow(0 0 2px #fff6c2);
}

.legend-car__beam {
  opacity: var(--scene-beam);
}

/* the car bobs a little on its suspension; the wheels turn */
.legend-car__bob {
  animation: bob 0.55s ease-in-out infinite alternate;
}

@keyframes bob {
  to {
    transform: translateY(-28px);
  }
}

.legend-car__wheel {
  transform-box: fill-box;
  transform-origin: center;
  animation: wheel-roll 0.45s linear infinite;
}

@keyframes wheel-roll {
  to {
    transform: rotate(-360deg); /* the y axis is flipped in the drawing, so this turns forwards */
  }
}
</style>
