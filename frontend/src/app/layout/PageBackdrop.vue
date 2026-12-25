<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { carBodyPath, LEGEND_CARS } from '@/shared/art/legendCarShapes'

// Behind every page: a very faint technical drawing of a JDM legend, standing at the foot of the
// window. It drives along as the page is scrolled (where the browser can do that in CSS; elsewhere,
// and for people who ask for less motion, it stands still). Each section has its own car.
const SECTION_CARS = {
  parts: 'rx7',
  cars: 'supra',
  garage: 'supra',
  rentals: 'nsx',
  meets: 'rx7',
}

const route = useRoute()
const model = computed(() => SECTION_CARS[route.path.split('/')[1]] ?? 'gtr')
const car = computed(() => LEGEND_CARS[model.value])
const spokes = [0, 60, 120, 180, 240, 300]
</script>

<template>
  <div class="backdrop" aria-hidden="true">
    <Transition name="backdrop">
      <div :key="model" class="backdrop__scene">
        <span class="backdrop__code">{{ car.chassis[0] }}</span>
        <!-- the shapes are drawn with y pointing up, so the drawing is flipped -->
        <svg class="backdrop__car" :viewBox="`-4 -150 ${car.lengthPx + 8} 152`">
          <g transform="scale(1 -1)">
            <path :d="carBodyPath(car)" />
            <path v-for="window in car.windows" :key="window" :d="window" />
            <g v-for="wheel in car.wheels" :key="wheel.x">
              <circle :cx="wheel.x" :cy="wheel.h" :r="wheel.r" />
              <g class="backdrop__wheel">
                <circle :cx="wheel.x" :cy="wheel.h" :r="wheel.r * 0.7" />
                <circle :cx="wheel.x" :cy="wheel.h" :r="wheel.r * 0.16" />
                <line
                  v-for="angle in spokes"
                  :key="angle"
                  :x1="wheel.x + wheel.r * 0.16"
                  :x2="wheel.x + wheel.r * 0.7"
                  :y1="wheel.h"
                  :y2="wheel.h"
                  :transform="`rotate(${angle} ${wheel.x} ${wheel.h})`"
                />
              </g>
            </g>
            <rect
              class="backdrop__lamp"
              x="2"
              :y="car.tailH - 7"
              width="13"
              height="3.4"
              rx="1.7"
            />
          </g>
        </svg>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.backdrop,
.backdrop__scene {
  position: fixed;
  inset: 0;
  z-index: -1;
  overflow: hidden;
  pointer-events: none;
}

.backdrop__scene {
  color: var(--color-text);
  opacity: 0.08;
}

[data-theme='dark'] .backdrop__scene {
  opacity: 0.12;
}

/* the chassis code, over where the car drives to */
.backdrop__code {
  position: absolute;
  top: 24vh;
  right: 4vw;
  color: transparent;
  font-family: var(--font-display);
  font-size: clamp(64px, 13vw, 240px);
  line-height: 1;
  -webkit-text-stroke: 1px var(--color-text);
}

.backdrop__car {
  position: absolute;
  bottom: 5vh;
  left: 12vw;
  width: max(560px, min(74vw, 1240px));
  fill: none;
  stroke: currentColor;
  stroke-width: 1.3;
}

.backdrop__car * {
  vector-effect: non-scaling-stroke;
}

.backdrop__lamp {
  fill: var(--color-led);
  stroke: none;
}

.backdrop__wheel {
  transform-box: fill-box;
  transform-origin: center;
}

/* on a phone the words fill the whole width: just the car */
@media (max-width: 700px) {
  .backdrop__code {
    display: none;
  }
}

.backdrop-enter-active,
.backdrop-leave-active {
  transition: opacity 0.6s;
}

.backdrop-enter-from,
.backdrop-leave-to {
  opacity: 0;
}

@supports (animation-timeline: scroll()) {
  @media (prefers-reduced-motion: no-preference) {
    .backdrop__car {
      animation: backdrop-drive linear both;
      animation-timeline: scroll(root);
    }

    .backdrop__wheel {
      animation: backdrop-roll linear both;
      animation-timeline: scroll(root);
    }
  }
}

@keyframes backdrop-drive {
  from {
    transform: translateX(-20vw);
  }
  to {
    transform: translateX(34vw);
  }
}

/* the drawing is flipped, so this rolls forwards */
@keyframes backdrop-roll {
  to {
    transform: rotate(-540deg);
  }
}
</style>
