<script setup>
import { useId } from 'vue'

// One of "The Big Three" JDM legends, as a side-on silhouette for the background scene:
//   rx7   = Mazda RX-7 (FD3S)         low and flowing, long smooth roofline
//   supra = Toyota Supra (A80)        high tail, big wing, rounded cabin
//   gtr   = Nissan Skyline GT-R (R34) boxy and square-shouldered, GT wing
// Drawn in a 200 x 60 box, facing right. The wheels spin and the headlights glow.
const props = defineProps({
  model: { type: String, required: true, validator: (v) => ['rx7', 'supra', 'gtr'].includes(v) },
})

const uid = useId()

const MODELS = {
  rx7: {
    label: 'RX-7 · FD3S',
    body: 'M8 47 L8 39 C8 36.5 10 34.5 13 34 C34 31 50 23 72 16.5 C84 13 98 11.5 112 12.5 C126 14 136 21 150 27 L176 34 C183 35.5 188 38.5 189 42 L189 47 Z',
    glass: ['M66 28 C76 20.5 88 15.5 108 15 C121 16.2 130 21.5 141 28 Z'],
    wing: 'M8 33.2 L25 32 L25 34 L9 35.2 Z',
    struts: '',
    wheels: [42, 148],
    nose: [178, 35],
    tail: 'M9 38 H13 V41.5 H9 Z',
  },
  supra: {
    label: 'SUPRA · A80',
    body: 'M8 47 L8 36 C8 33.5 10 32 13 31.5 L26 29.5 C37 24 49 14.5 72 11 C86 9 100 9.2 112 11.5 C126 14.5 138 22 152 27.5 L174 32 C182 33.5 187 36.5 188 41 L188 47 Z',
    glass: [
      'M52 27 C62 17.5 76 12.5 96 12 L96 27 Z',
      'M100 12.2 C116 12.8 128 19 141 27 L100 27 Z',
    ],
    wing: 'M3 18.5 H32 V22 H3 Z',
    struts: 'M10 22 V32 M25 22 V29.5',
    wheels: [40, 146],
    nose: [176, 33],
    tail: 'M9 33.5 H13 V37 H9 Z',
  },
  gtr: {
    label: 'GT-R · R34',
    body: 'M8 47 L8 34 C8 31.5 10 30 13 29.5 L32 28 C40 26.5 46 20 56 15 C60 13 65 12.5 72 12.5 L108 12.5 C118 12.5 124 15.5 130 19.5 L144 28 L177 33 C184 34 188 37.5 189 41.5 L189 47 Z',
    glass: [
      'M46 27.5 C52 19.5 58 15.5 65 14.5 L84 14.5 L84 27.5 Z',
      'M88 14.5 L108 14.5 C116 14.5 122 17.5 127 21.5 L138 27.5 L88 27.5 Z',
    ],
    wing: 'M4 15.5 H30 V19 H4 Z',
    struts: 'M10 19 V30 M24 19 V28.5',
    wheels: [40, 150],
    nose: [178, 34],
    tail: 'M9 36 H13 V39.5 H9 Z',
  },
}

const car = MODELS[props.model]

// Five spokes for each wheel, as short lines from the centre.
const spokes = Array.from({ length: 5 }, (_, i) => {
  const angle = (i * 72 * Math.PI) / 180
  return { x: Math.cos(angle) * 5.4, y: Math.sin(angle) * 5.4 }
})
</script>

<template>
  <div class="legend-car">
    <span class="legend-car__label">{{ car.label }}</span>

    <svg class="legend-car__svg" viewBox="0 0 200 60" overflow="visible" aria-hidden="true">
      <defs>
        <linearGradient :id="`${uid}-beam`" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#fff6c2" stop-opacity="1" />
          <stop offset="100%" stop-color="#fff6c2" stop-opacity="0" />
        </linearGradient>
        <!-- wheel arches cut out of the body -->
        <mask :id="`${uid}-arches`">
          <rect x="-10" y="0" width="220" height="60" fill="#fff" />
          <circle v-for="x in car.wheels" :key="x" :cx="x" cy="45" r="11.8" fill="#000" />
        </mask>
      </defs>

      <!-- headlight beam, brighter at night -->
      <path
        class="legend-car__beam"
        :d="`M${car.nose[0] + 4} ${car.nose[1] + 2} L${car.nose[0] + 100} ${car.nose[1] - 14} L${car.nose[0] + 100} ${car.nose[1] + 22} Z`"
        :fill="`url(#${uid}-beam)`"
      />

      <g class="legend-car__bob">
        <g :mask="`url(#${uid}-arches)`">
          <path class="legend-car__body" :d="car.body" />
        </g>
        <path v-if="car.wing" class="legend-car__body" :d="car.wing" />
        <path v-if="car.struts" class="legend-car__strut" :d="car.struts" />
        <path v-for="(window, i) in car.glass" :key="i" class="legend-car__glass" :d="window" />

        <!-- lights -->
        <path
          class="legend-car__head"
          :d="`M${car.nose[0]} ${car.nose[1]} L${car.nose[0] + 10} ${car.nose[1] + 5} L${car.nose[0] + 2} ${car.nose[1] + 4.4} Z`"
        />
        <path class="legend-car__tail" :d="car.tail" />

        <!-- wheels -->
        <g v-for="x in car.wheels" :key="x">
          <circle :cx="x" cy="45" r="9.4" fill="#05071a" />
          <g class="legend-car__wheel" :style="{ transformOrigin: `${x}px 45px` }">
            <circle :cx="x" cy="45" r="6.2" fill="none" stroke="#cdd3ff" stroke-width="1.2" />
            <line
              v-for="(spoke, i) in spokes"
              :key="i"
              :x1="x"
              y1="45"
              :x2="x + spoke.x"
              :y2="45 + spoke.y"
              stroke="#cdd3ff"
              stroke-width="1.1"
              stroke-linecap="round"
            />
          </g>
          <circle :cx="x" cy="45" r="1.6" fill="#cdd3ff" />
        </g>
      </g>
    </svg>
  </div>
</template>

<style scoped>
.legend-car {
  position: relative;
}

.legend-car__svg {
  display: block;
  width: 100%;
  height: auto;
}

/* a tiny "car spotter" tag above each car */
.legend-car__label {
  position: absolute;
  left: 18%;
  bottom: 100%;
  margin-bottom: 4px;
  padding: 2px 7px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--color-surface) 70%, transparent);
  border: 1px solid var(--color-border);
  color: var(--color-text-muted);
  font-family: var(--font-heading);
  font-size: 9px;
  font-weight: 600;
  letter-spacing: 0.1em;
  white-space: nowrap;
}

.legend-car__body {
  fill: var(--scene-car);
  stroke: var(--scene-car-edge);
  stroke-width: 0.7;
}

.legend-car__strut {
  fill: none;
  stroke: var(--scene-car);
  stroke-width: 2;
  stroke-linecap: round;
}

.legend-car__glass {
  fill: var(--scene-car-glass);
}

.legend-car__head {
  fill: #fff6c2;
  filter: drop-shadow(0 0 3px #fff6c2);
}

.legend-car__tail {
  fill: #ff3b52;
  filter: drop-shadow(0 0 3px #ff3b52);
}

.legend-car__beam {
  opacity: var(--scene-beam);
}

/* the car gently bobs on the road, and the wheels turn */
.legend-car__bob {
  animation: bob 0.55s ease-in-out infinite alternate;
}

@keyframes bob {
  to {
    transform: translateY(-1.2px);
  }
}

.legend-car__wheel {
  animation: spin 0.4s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

@media (max-width: 700px) {
  .legend-car__label {
    display: none;
  }
}
</style>
