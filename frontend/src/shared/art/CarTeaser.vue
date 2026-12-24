<script setup>
import { useId } from 'vue'
import wheelPicture from '@/shared/art/renders/wheel-front.webp'
import { carBodyPath, LEGEND_CARS } from '@/shared/art/legendCarShapes'

// A car from the side in a dark studio, like a teaser photo: only its edges catch the light. While
// the mouse is over the card or link it is on, its lights come on and its wheels turn.
//   half   only the front half, for a half-cut
const props = defineProps({
  model: { type: String, required: true, validator: (v) => v in LEGEND_CARS },
  half: { type: Boolean, default: false },
})

const uid = useId()
const car = LEGEND_CARS[props.model]
const body = carBodyPath(car)
const [length, height] = [car.lengthPx, car.lengthPx * 0.34]
const cut = props.half ? length * 0.46 : 0
const REFLECTION = height * 0.22
const archTop = Math.max(...car.wheels.map((wheel) => wheel.h + wheel.r + 5))
</script>

<template>
  <!-- the shapes are drawn with y pointing up, so the drawing is flipped -->
  <svg
    class="teaser"
    :viewBox="`${cut - 6} 0 ${length - cut + 12} ${height + REFLECTION}`"
    aria-hidden="true"
  >
    <defs>
      <linearGradient :id="`${uid}-paint`" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#08090a" />
        <stop offset="0.3" stop-color="#15181b" />
        <stop offset="0.52" stop-color="#4a5259" />
        <stop offset="0.6" stop-color="#22272b" />
        <stop offset="1" stop-color="#5a636b" />
      </linearGradient>
      <linearGradient :id="`${uid}-edge`" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0.5" stop-color="#fff" stop-opacity="0" />
        <stop offset="0.68" stop-color="#dfe7ee" stop-opacity="0.7" />
        <stop offset="1" stop-color="#fff" />
      </linearGradient>
      <linearGradient :id="`${uid}-glass`" x1="0" y1="0" x2="0.35" y2="1">
        <stop offset="0" stop-color="#040506" />
        <stop offset="0.6" stop-color="#0c0f12" />
        <stop offset="1" stop-color="#4c555d" />
      </linearGradient>
      <linearGradient :id="`${uid}-fade`" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#fff" stop-opacity="0.34" />
        <stop offset="1" stop-color="#fff" stop-opacity="0" />
      </linearGradient>
      <linearGradient :id="`${uid}-beam`" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#fff" stop-opacity="0.75" />
        <stop offset="1" stop-color="#cfe2ff" stop-opacity="0" />
      </linearGradient>
      <filter :id="`${uid}-soft`" x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="5" />
      </filter>
      <filter :id="`${uid}-glow`" x="-400%" y="-400%" width="900%" height="900%">
        <feGaussianBlur stdDeviation="7" />
      </filter>
      <clipPath :id="`${uid}-body`"><path :d="body" /></clipPath>
      <clipPath :id="`${uid}-upper`">
        <rect x="-5" :y="archTop" :width="length + 10" :height="height" />
      </clipPath>
      <mask :id="`${uid}-floor`">
        <rect
          x="-20"
          :y="height"
          :width="length + 40"
          :height="REFLECTION"
          :fill="`url(#${uid}-fade)`"
        />
      </mask>
      <g :id="`${uid}-car`">
        <circle
          v-for="wheel in car.wheels"
          :key="`well${wheel.x}`"
          :cx="wheel.x"
          :cy="wheel.h"
          :r="wheel.r + 5"
          fill="#000"
        />
        <path :d="body" :fill="`url(#${uid}-paint)`" />
        <!-- light spilling over the roof and shoulders, inside the outline -->
        <path
          :d="body"
          fill="none"
          :stroke="`url(#${uid}-edge)`"
          stroke-width="16"
          opacity="0.8"
          :clip-path="`url(#${uid}-body)`"
          :filter="`url(#${uid}-soft)`"
        />
        <path
          v-for="window in car.windows"
          :key="window"
          :d="window"
          :fill="`url(#${uid}-glass)`"
          stroke="#59626a"
          stroke-width="0.5"
        />
        <path
          :d="body"
          fill="none"
          :stroke="`url(#${uid}-edge)`"
          stroke-width="1.3"
          :clip-path="`url(#${uid}-upper)`"
        />
      </g>
    </defs>

    <g :transform="`translate(0 ${height}) scale(1 -1)`">
      <use :href="`#${uid}-car`" />

      <g v-for="wheel in car.wheels" :key="wheel.x">
        <image
          class="teaser__wheel"
          :href="wheelPicture"
          :x="wheel.x - wheel.r"
          :y="wheel.h - wheel.r"
          :width="wheel.r * 2"
          :height="wheel.r * 2"
        />
      </g>

      <!-- lights: a faint glimmer that comes fully on -->
      <g class="teaser__lights">
        <path
          class="teaser__beam"
          :d="`M${length - 4} ${car.noseH + 2} L${length + 130} ${car.noseH + 34} L${length + 130} ${car.noseH - 44} Z`"
          :fill="`url(#${uid}-beam)`"
          :filter="`url(#${uid}-soft)`"
        />
        <ellipse
          :cx="length - 7"
          :cy="car.noseH + 2"
          rx="11"
          ry="5"
          fill="#eaf3ff"
          :filter="`url(#${uid}-glow)`"
        />
        <rect :x="length - 17" :y="car.noseH" width="13" height="3" rx="1.5" fill="#fff" />
        <template v-if="!half">
          <ellipse
            cx="4"
            :cy="car.tailH - 5"
            rx="12"
            ry="8"
            fill="#ff1f35"
            :filter="`url(#${uid}-glow)`"
          />
          <rect x="2" :y="car.tailH - 7" width="14" height="3.4" rx="1.7" fill="#ff3347" />
        </template>
      </g>
    </g>

    <!-- the shiny floor -->
    <g :mask="`url(#${uid}-floor)`">
      <g :transform="`translate(0 ${height})`"><use :href="`#${uid}-car`" /></g>
    </g>
  </svg>
</template>

<style scoped>
.teaser {
  display: block;
  overflow: visible;
}

.teaser__wheel {
  filter: brightness(1.5);
  transform-box: fill-box;
  transform-origin: center;
  animation: spin 1.1s linear infinite reverse; /* flipped drawing, so this rolls forwards */
  animation-play-state: paused;
}

.teaser__lights {
  opacity: 0.4;
  transition: opacity 0.12s;
}

.teaser__beam {
  opacity: 0;
  transition: opacity 0.3s 0.12s;
}

:is(article, a, .gallery__empty, .car-studio):hover .teaser__wheel {
  animation-play-state: running;
}

:is(article, a, .gallery__empty, .car-studio):hover .teaser__lights {
  opacity: 1;
  animation: teaser-ignition 0.35s linear;
}

:is(article, a, .gallery__empty, .car-studio):hover .teaser__beam {
  opacity: 1;
}

/* xenon lamps flicker once as they start */
@keyframes teaser-ignition {
  0%,
  40% {
    opacity: 0.4;
  }
  15%,
  60%,
  100% {
    opacity: 1;
  }
}
</style>
