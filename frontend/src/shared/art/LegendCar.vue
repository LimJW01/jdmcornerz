<script setup>
import { useId } from 'vue'
import { LEGEND_LINES, linePath } from '@/shared/art/legendCarLines'

// One of the four signature cars, drawn in light: only its design lines, on dark glass, with its
// lamps on. The lines draw themselves as it appears, and now and then a gleam runs over them.
// Meant for a dark background (.car-studio, CardMedia with `dark`, PageHero).
const props = defineProps({
  model: { type: String, required: true, validator: (v) => v in LEGEND_LINES },
})

const uid = useId()
const car = LEGEND_LINES[props.model]
const viewBox = `-20 -20 1540 ${car.height + 60}`
const body = linePath(car.body)

// The spokes run from the hub to the rim; as pairs of lines, they look like real ones.
const wheels = car.wheels.map(({ tyre, rim, spokes }) => {
  const [x, y, rx, ry] = rim
  const on = (angle, reach) =>
    `${Math.round(x + rx * reach * Math.sin(angle))} ${Math.round(y - ry * reach * Math.cos(angle))}`
  const width = 0.9 / spokes
  return {
    tyre,
    rim,
    spokes: Array.from({ length: spokes }, (_, i) => {
      const angle = (i * Math.PI * 2) / spokes
      return `M${on(angle - width * 1.8, 0.24)}L${on(angle - width * 0.7, 0.93)}M${on(angle + width * 1.8, 0.24)}L${on(angle + width * 0.7, 0.93)}`
    }).join(''),
  }
})
</script>

<template>
  <span class="legend-car" aria-hidden="true">
    <svg :viewBox="viewBox">
      <defs>
        <linearGradient :id="`${uid}-glass`" x1="0" y1="0" x2="0.25" y2="1">
          <stop offset="0" stop-color="#c9d8e4" stop-opacity="0.2" />
          <stop offset="0.45" stop-color="#7f909d" stop-opacity="0.07" />
          <stop offset="1" stop-color="#000" stop-opacity="0.4" />
        </linearGradient>
        <filter :id="`${uid}-glow`" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
        <filter :id="`${uid}-soft`" x="-20%" y="-80%" width="140%" height="260%">
          <feGaussianBlur stdDeviation="26" />
        </filter>
      </defs>

      <ellipse
        class="legend-car__floor"
        cx="750"
        :cy="car.height * 0.88"
        rx="700"
        ry="66"
        :filter="`url(#${uid}-soft)`"
      />
      <ellipse
        v-for="{ tyre } in wheels"
        :key="tyre[0]"
        class="legend-car__tyre"
        :cx="tyre[0]"
        :cy="tyre[1]"
        :rx="tyre[2]"
        :ry="tyre[3]"
      />
      <path :d="body" :fill="`url(#${uid}-glass)`" />
      <path v-for="line in car.glass" :key="line" class="legend-car__window" :d="linePath(line)" />
      <path class="legend-car__halo" :d="body" :filter="`url(#${uid}-glow)`" />
      <g class="legend-car__lines">
        <g :id="`${uid}-lines`">
          <path :d="body" pathLength="1" class="legend-car__edge" />
          <path v-for="line in car.lines" :key="line" :d="linePath(line)" pathLength="1" />
          <path v-for="line in car.glass" :key="line" :d="linePath(line)" pathLength="1" />
          <template v-for="wheel in wheels" :key="wheel.spokes">
            <ellipse
              v-for="[cx, cy, rx, ry] in [wheel.tyre, wheel.rim]"
              :key="rx"
              :cx="cx"
              :cy="cy"
              :rx="rx"
              :ry="ry"
              pathLength="1"
            />
            <ellipse
              :cx="wheel.rim[0]"
              :cy="wheel.rim[1]"
              :rx="wheel.rim[2] * 0.2"
              :ry="wheel.rim[3] * 0.2"
              pathLength="1"
            />
            <path :d="wheel.spokes" pathLength="1" />
          </template>
        </g>
      </g>

      <g class="legend-car__lamps">
        <path
          v-for="line in car.lamps"
          :key="line"
          :d="linePath(line)"
          :filter="`url(#${uid}-glow)`"
          class="legend-car__shine"
        />
        <path v-for="line in car.lamps" :key="line" :d="linePath(line)" class="legend-car__lamp" />
        <ellipse
          v-for="[cx, cy, rx, ry] in car.eyes"
          :key="cx"
          class="legend-car__eye"
          :cx="cx"
          :cy="cy"
          :rx="rx"
          :ry="ry"
        />
        <path v-for="line in car.marks" :key="line" class="legend-car__mark" :d="linePath(line)" />
      </g>
    </svg>
    <svg class="legend-car__gleam" :viewBox="viewBox"><use :href="`#${uid}-lines`" /></svg>
  </span>
</template>

<style scoped>
.legend-car {
  position: relative;
  display: block;
}

.legend-car svg {
  display: block;
  width: 100%;
  height: 100%;
  fill: none;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.legend-car__floor {
  fill: rgb(0 0 0 / 0.7);
}

.legend-car__tyre {
  fill: rgb(6 7 8 / 0.75);
}

.legend-car__window {
  fill: rgb(5 7 9 / 0.55);
}

.legend-car__halo {
  stroke: #cfe0ee;
  stroke-width: 12;
  opacity: 0.22;
}

.legend-car__lines {
  stroke: #b9c7d2;
  stroke-width: 2;
}

.legend-car__edge {
  stroke: #f1f6fa;
  stroke-width: 3.4;
}

.legend-car__lamp {
  fill: rgb(226 239 250 / 0.24);
  stroke: #fff;
  stroke-width: 3;
}

.legend-car__shine {
  fill: #dcecfa;
  opacity: 0.75;
}

.legend-car__eye {
  fill: rgb(255 255 255 / 0.55);
  stroke: #fff;
  stroke-width: 2;
}

.legend-car__mark {
  fill: var(--color-led);
  filter: drop-shadow(0 0 10px var(--color-led));
}

/* a second set of brighter lines, seen only through a band of light that runs across */
.legend-car .legend-car__gleam {
  position: absolute;
  inset: 0;
  stroke: #fff;
  stroke-width: 4;
  filter: drop-shadow(0 0 5px #bfe0ff);
  mask-image: linear-gradient(105deg, transparent 44%, #000 50%, transparent 56%);
  mask-size: 300% 100%;
  mask-position: 100% 0;
}

@media (prefers-reduced-motion: no-preference) {
  .legend-car [pathLength] {
    stroke-dasharray: 1;
    animation: legend-draw 1.8s cubic-bezier(0.5, 0, 0.2, 1) backwards;
  }

  .legend-car__lamps {
    animation: legend-lights 0.5s 1.5s linear backwards;
  }

  .legend-car .legend-car__gleam {
    animation: legend-gleam 7s 2s ease-in-out infinite;
  }
}

@keyframes legend-draw {
  from {
    stroke-dashoffset: 1;
  }
}

/* the lamps flicker once as they come on */
@keyframes legend-lights {
  0%,
  45% {
    opacity: 0;
  }
  20%,
  70%,
  100% {
    opacity: 1;
  }
}

@keyframes legend-gleam {
  0% {
    mask-position: 100% 0;
  }
  45%,
  100% {
    mask-position: 0 0;
  }
}
</style>
