<script setup>
// A car part drawn in thin lines, with the one movement it makes in real life: the piston goes up
// and down, the gears mesh, the coilover squeezes, the headlight pops up...
//   <PartDrawing name="piston" />
// The movement is paused until something around it sets --part-motion: running, e.g. a card or a
// link while the mouse is over it.
defineProps({
  name: {
    type: String,
    required: true,
    validator: (v) => PART_NAMES.includes(v),
  },
})

// A gear's outline: `teeth` teeth between the root and tip circles, starting at `phase` degrees.
function gearPath(cx, cy, teeth, root, tip, phase) {
  const step = 360 / teeth
  const at = (radius, degrees) => {
    const a = ((phase + degrees) * Math.PI) / 180
    return `${(cx + radius * Math.cos(a)).toFixed(2)} ${(cy + radius * Math.sin(a)).toFixed(2)}`
  }
  const points = Array.from({ length: teeth }, (_, i) => [
    at(root, (i - 0.3) * step),
    at(tip, (i - 0.16) * step),
    at(tip, (i + 0.16) * step),
    at(root, (i + 0.3) * step),
  ]).flat()
  return `M${points.join(' L')} Z`
}

// Two meshing gears, 50 degrees apart: a tooth of the big one meets a gap in the small one.
const bigGear = gearPath(24, 25, 16, 13.6, 18, 50)
const smallGear = gearPath(41, 45.3, 10, 8, 12.4, 230 + 18)

// Positions around a circle, e.g. for wheel nuts.
const around = (count) => Array.from({ length: count }, (_, i) => (i * 360) / count)
</script>

<script>
export const PART_NAMES = [
  'piston',
  'gears',
  'wheel',
  'disc',
  'coilover',
  'spark-plug',
  'steering-wheel',
  'headlight',
  'gauge',
]
</script>

<template>
  <svg class="part-drawing" viewBox="0 0 64 64" aria-hidden="true">
    <template v-if="name === 'piston'">
      <path class="part-drawing__guide" d="M13 4 V60 M51 4 V60" />
      <g class="part-drawing__stroke">
        <path d="M27 24 L25 52 M37 24 L39 52" />
        <circle cx="32" cy="55" r="7" />
        <circle cx="32" cy="55" r="3.5" />
        <path d="M15 8 H49 V29 Q49 33 45 33 H41 Q39 27 32 27 Q25 27 23 33 H19 Q15 33 15 29 Z" />
        <path d="M15 12 H49 M15 15 H49 M15 18 H49" />
        <circle cx="32" cy="23" r="3" />
      </g>
    </template>

    <template v-else-if="name === 'gears'">
      <g class="part-drawing__spin" style="transform-origin: 24px 25px">
        <path :d="bigGear" />
        <circle cx="24" cy="25" r="5" />
        <circle
          v-for="a in around(5)"
          :key="a"
          cx="33"
          cy="25"
          r="1.6"
          :transform="`rotate(${a} 24 25)`"
        />
      </g>
      <g
        class="part-drawing__spin part-drawing__spin--small-gear"
        style="transform-origin: 41px 45.3px"
      >
        <path :d="smallGear" />
        <circle cx="41" cy="45.3" r="3.6" />
      </g>
    </template>

    <template v-else-if="name === 'wheel'">
      <circle cx="32" cy="32" r="29" />
      <g class="part-drawing__spin">
        <circle cx="32" cy="32" r="22.5" />
        <circle cx="32" cy="32" r="20.5" />
        <!-- six forged spokes, each widening towards the rim -->
        <path
          v-for="a in around(6)"
          :key="a"
          d="M29.6 25.4 L27.4 12.1 M34.4 25.4 L36.6 12.1 M32 23 V14"
          :transform="`rotate(${a} 32 32)`"
        />
        <circle cx="32" cy="32" r="7" />
        <circle
          v-for="a in around(5)"
          :key="`n${a}`"
          cx="32"
          cy="27.6"
          r="1"
          :transform="`rotate(${a} 32 32)`"
        />
        <circle cx="32" cy="32" r="2" />
      </g>
    </template>

    <template v-else-if="name === 'disc'">
      <g class="part-drawing__spin">
        <circle cx="32" cy="32" r="26" />
        <circle cx="32" cy="32" r="14" />
        <path
          v-for="a in around(12)"
          :key="a"
          d="M32 15.5 Q34.5 12 34 8.5"
          :transform="`rotate(${a} 32 32)`"
        />
        <circle
          v-for="a in around(5)"
          :key="`n${a}`"
          cx="32"
          cy="23"
          r="1.5"
          :transform="`rotate(${a} 32 32)`"
        />
        <circle cx="32" cy="32" r="5" />
      </g>
      <path
        class="part-drawing__cover"
        d="M46 9.5 A26.5 26.5 0 0 1 58.4 30 L61 30 V42 L56.5 45 A28 28 0 0 1 52 50 L43.5 41.5 A15 15 0 0 0 43 21 L42 12 Z"
        transform="rotate(-8 32 32)"
      />
    </template>

    <template v-else-if="name === 'coilover'">
      <path d="M22 5 H42 M24 9 H40 M32 5 V2" />
      <g class="part-drawing__spring">
        <path d="M20 13 L44 18 M44 18 L20 22 L44 27 L20 31 L44 36 L20 40" />
      </g>
      <path d="M29 9 V41 M35 9 V41" />
      <path class="part-drawing__cover" d="M18 41 H46 V45 H18 Z M25 45 H39 V55 H25 Z" />
      <circle class="part-drawing__cover" cx="32" cy="58" r="4.5" />
      <circle cx="32" cy="58" r="1.8" />
    </template>

    <template v-else-if="name === 'spark-plug'">
      <path
        d="M29 3 H35 V7 H29 Z M27 7 H37 L38 24 H26 Z M26.5 12 H37.5 M26.3 16 H37.7 M26 20 H38"
      />
      <path d="M21 24 H43 V32 H21 Z M28 24 V32 M36 24 V32" />
      <path d="M25 32 H39 V46 H25 Z M25 36.5 L39 34 M25 40.5 L39 38 M25 44.5 L39 42" />
      <path d="M30 46 V50 H34 V46 M39 46 V61 H29" />
      <path class="part-drawing__spark" d="M32 51.5 V59.5" />
    </template>

    <template v-else-if="name === 'steering-wheel'">
      <g class="part-drawing__steer">
        <circle cx="32" cy="32" r="28" />
        <circle cx="32" cy="32" r="24" />
        <path d="M8.4 28 L23 28.6 M8.4 35 L23 35.4 M55.6 28 L41 28.6 M55.6 35 L41 35.4" />
        <path d="M28.6 41 L28.4 55.6 M35.4 41 L35.6 55.6" />
        <circle cx="32" cy="32" r="9.5" />
        <circle cx="32" cy="32" r="5" />
      </g>
    </template>

    <template v-else-if="name === 'headlight'">
      <g class="part-drawing__pop">
        <path d="M14 44 V17 Q14 13 18 13 H46 Q50 13 50 17 V44" />
        <path d="M19 40 V20 Q19 18 21 18 H43 Q45 18 45 20 V40 Z" />
        <circle cx="32" cy="29" r="8" />
        <path d="M27 24 V34 M32 21 V37 M37 24 V34" />
      </g>
      <path class="part-drawing__cover" d="M2 43 Q32 37 62 43 V54 Q32 50 2 54 Z" />
      <path d="M2 48 Q32 43 62 48" />
    </template>

    <template v-else>
      <circle cx="32" cy="32" r="28" />
      <path
        v-for="a in around(24).filter((degrees) => degrees <= 135 || degrees >= 225)"
        :key="a"
        :d="a % 45 === 0 ? 'M32 8 V14' : 'M32 8 V11'"
        :transform="`rotate(${a} 32 32)`"
      />
      <path
        class="part-drawing__spark part-drawing__spark--on"
        d="M52.6 32 A20.6 20.6 0 0 1 46.6 46.6"
      />
      <path class="part-drawing__needle" d="M32 36 L31 32 L32 13 L33 32 Z" />
      <circle class="part-drawing__cover" cx="32" cy="32" r="3.5" />
    </template>
  </svg>
</template>

<style scoped>
.part-drawing {
  display: block;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.25;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.part-drawing * {
  vector-effect: non-scaling-stroke;
}

/* hides what moves behind it */
.part-drawing__cover {
  fill: var(--part-background, var(--color-bg));
}

.part-drawing__guide {
  opacity: 0.35;
}

.part-drawing g,
.part-drawing .part-drawing__needle,
.part-drawing .part-drawing__spark {
  animation-play-state: var(--part-motion, paused);
}

.part-drawing__spin {
  transform-origin: 32px 32px;
  animation: spin 8s linear infinite;
}

/* the 10-tooth gear turns 16/10 as fast as the 16-tooth one, the other way */
.part-drawing__spin--small-gear {
  animation-duration: 5s;
  animation-direction: reverse;
}

.part-drawing__stroke {
  animation: part-stroke 0.7s ease-in-out infinite alternate;
}

@keyframes part-stroke {
  to {
    transform: translateY(5px);
  }
}

.part-drawing__spring {
  transform-origin: 32px 41px;
  animation: part-squeeze 0.6s ease-in-out infinite alternate;
}

@keyframes part-squeeze {
  to {
    transform: scaleY(0.78);
  }
}

.part-drawing__spark {
  stroke: var(--color-accent);
  animation: part-spark 1.2s linear infinite;
}

.part-drawing__spark--on {
  animation: none;
}

@keyframes part-spark {
  50% {
    opacity: 0.15;
  }
}

.part-drawing__steer {
  transform-origin: 32px 32px;
  animation: part-steer 1.6s ease-in-out infinite;
}

@keyframes part-steer {
  25% {
    transform: rotate(-28deg);
  }
  75% {
    transform: rotate(28deg);
  }
}

.part-drawing__pop {
  animation: part-pop 1.4s ease-in-out infinite alternate;
}

@keyframes part-pop {
  0%,
  15% {
    transform: none;
  }
  85%,
  100% {
    transform: translateY(24px);
  }
}

.part-drawing__needle {
  transform-origin: 32px 32px;
  transform: rotate(-100deg);
  animation: part-sweep 1.5s ease-in-out infinite alternate;
}

@keyframes part-sweep {
  from {
    transform: rotate(-100deg);
  }
  to {
    transform: rotate(110deg);
  }
}
</style>
