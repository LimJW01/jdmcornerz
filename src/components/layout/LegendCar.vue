<script setup>
import { useId } from 'vue'

// "The Four Kings" of JDM, as side profiles traced from a reference photo of the real cars:
//   gtr   = Nissan Skyline GT-R (R34)   real length 4600 mm
//   supra = Toyota Supra (A80 / MK4)    real length 4515 mm
//   rx7   = Mazda RX-7 (FD3S)           real length 4285 mm
//   nsx   = Honda NSX (NA1)             real length 4405 mm
//
// Each outline is written in the photo's pixels: x from the rear of the car forwards, y UP from the
// ground. `lengthPx` is how long the car is in those pixels; the drawing is then scaled so the car is
// its real length in millimetres. All four share the same box, so their true sizes compare correctly.
const props = defineProps({
  model: {
    type: String,
    required: true,
    validator: (v) => ['gtr', 'supra', 'rx7', 'nsx'].includes(v),
  },
})

const uid = useId()

const MODELS = {
  // Bayside Blue. Flat roof, tall square tail, long boot, rear wing on posts, black 6-spoke wheels.
  gtr: {
    length: 4600,
    lengthPx: 470,
    paint: ['#123a8a', '#1f52b8', '#4d86e8'],
    axles: [107, 400],
    tyres: [34, 34],
    spokes: 6,
    rim: '#1f2333',
    rimLip: '#c9cfdf',
    caliper: '#e3263b',
    body:
      'M2 26 L0 32 L0 103 C0 105 2 106 4 106 L84 111 C102 117 130 128 158 134 L249 134 ' +
      'C258 131 266 125 274 119 L312 94 C340 89 375 83 403 79 C425 76 445 72 459 69 ' +
      'C465 68 469 66 470 63 L470 30 C470 24 467 20 462 18 L430 19 L6 23 Z',
    canopy: '',
    windows: [
      'M300 96 L262 124 C258 128 254 130 248 131 L216 131 L216 100 Z',
      'M210 131 L176 131 C165 126 155 118 146 110 L210 103 Z',
    ],
    belt: 'M466 64 C430 74 380 82 320 92 C240 100 140 106 10 104',
    wing: 'M-11 125 L49 117 L49 113 L-11 121 Z M-13 112 L-8 112 L-8 129 L-13 129 Z',
    struts: 'M10 106 L11 120 M35 108 L36 116',
    extras: [
      { d: 'M52 78 L77 78 L77 92 L52 92 Z', kind: 'outline' },
      { d: 'M338 50 L345 50 L352 70 L345 70 Z', kind: 'vent' },
      { d: 'M0 80 L4 80 L4 96 L0 96 Z', kind: 'tail' },
      { d: 'M452 72 L468 66 L469 60 L455 66 Z', kind: 'head' },
    ],
    lightH: 50,
  },

  // Orange. Round tail, low wing over the deck, rear glass curving up to a domed roof,
  // long sweeping bonnet, rounded nose, small scoop ahead of the rear wheel. Silver 10-spoke wheels.
  supra: {
    length: 4515,
    lengthPx: 484,
    paint: ['#b8410a', '#e8661c', '#ff9a4d'],
    axles: [101, 389],
    tyres: [32, 32],
    spokes: 10,
    rim: '#d6dbea',
    body:
      'M3 23 L0 34 L0 88 C1 94 4 98 9 99 L94 105 C110 110 130 120 151 126 C168 131 185 134 200 135 ' +
      'C215 136 230 136 242 134 C258 124 275 108 291 94 C307 91 323 87 340 84 C365 80 390 74 410 70 ' +
      'C430 67 446 65 459 63 C470 61 477 58 480 55 C483 52 484 50 484 46 L484 28 C484 22 480 18 474 16 ' +
      'L440 16 L6 21 Z',
    canopy: '',
    windows: [
      'M284 98 C272 108 258 122 244 131 C230 133 215 133 200 132 C180 129 160 120 140 104 ' +
        'C190 101 240 99 284 98 Z',
    ],
    belt: 'M478 56 C440 66 400 76 350 84 C280 96 180 104 20 96',
    wing:
      'M18 110 C40 109 65 106 90 104 L90 101 C65 103 40 105 18 106 Z ' +
      'M40 99 C46 101 52 103 58 104 L64 104 C60 102 54 100 50 99 Z',
    struts: '',
    extras: [
      { d: 'M157 38 L172 41 L172 45 L157 43 Z', kind: 'vent' },
      { d: 'M0 78 C2 84 4 88 8 92 L15 91 C11 87 9 83 8 78 Z', kind: 'tail' },
      { d: 'M462 64 C470 62 476 59 480 55 L479 51 C474 55 468 58 460 60 Z', kind: 'head' },
    ],
    lightH: 46,
  },

  // Competition Yellow. Rear wing over a short tail, long glass hatch rising to a low roof,
  // raked windscreen, bonnet sloping to a low nose with a chin lip. Silver 10-spoke wheels.
  rx7: {
    length: 4285,
    lengthPx: 481,
    paint: ['#b98a00', '#f2c418', '#ffe066'],
    axles: [105, 395],
    tyres: [33, 33],
    spokes: 10,
    rim: '#d6dbea',
    body:
      'M3 25 L0 39 L0 86 C0 90 3 93 8 93 L17 93 C30 94 45 95 59 96 C80 102 105 115 129 125 ' +
      'C145 129 160 131 180 132 C200 132 225 131 242 129 C255 124 270 112 284 96 C300 91 312 88 326 85 ' +
      'C345 82 365 80 382 78 C410 74 435 68 452 64 C462 61 470 57 474 53 C478 51 481 49 481 45 ' +
      'L481 37 C481 32 479 28 475 25 L484 15 L470 14 L6 22 Z',
    canopy: '',
    windows: [
      'M281 97 L245 124 C238 127 225 128 210 128 L175 127 C160 120 148 110 138 101 ' +
        'C180 99 230 98 281 97 Z',
    ],
    belt: 'M472 54 C440 65 400 75 360 81 C300 88 200 95 20 92',
    wing: 'M7 110 L60 101 L60 98 L7 106 Z',
    struts: 'M22 95 L23 106 M47 97 L48 101',
    extras: [
      { d: 'M0 70 C2 76 4 80 8 84 L13 83 C10 79 8 75 7 70 Z', kind: 'tail' },
      { d: 'M470 50 L478 48 L479 44 L471 46 Z', kind: 'amber' },
    ],
    lightH: 44,
  },

  // Formula Red with a black canopy. Rear wing over a high flat deck, long sail panels up to the
  // canopy roof, windscreen meeting a far-forward cowl, long low bonnet, side air intake. Gold wheels.
  nsx: {
    length: 4405,
    lengthPx: 481,
    paint: ['#8f0d1d', '#d0172b', '#ff5a68'],
    axles: [100, 391],
    tyres: [31, 31],
    spokes: 10,
    rim: '#d4ae5a',
    body:
      'M3 35 L0 45 L0 96 C0 98 2 99 5 99 L100 100 C128 104 160 114 188 121 C210 125 250 125 280 123 ' +
      'C292 121 302 114 312 106 L340 86 C360 82 372 79 382 76 C405 71 425 67 439 64 C455 61 466 58 474 54 ' +
      'C479 52 481 50 481 46 L481 36 C481 31 478 28 472 26 L440 25 L6 27 Z',
    canopy: 'M318 90 L282 121 C260 124 220 125 180 122 C150 116 120 106 96 100 L170 96 L318 90 Z',
    windows: ['M305 91 C290 102 278 112 266 120 L205 121 C200 112 199 100 200 91 Z'],
    belt: 'M470 57 C420 68 370 78 330 86 C250 94 150 97 10 96',
    wing: 'M12 113 L58 104 L58 101 L12 109 Z',
    struts: 'M24 99 L25 110 M48 99 L49 104',
    extras: [
      { d: 'M157 72 C166 72 176 66 183 56 L181 44 C172 56 164 61 154 62 Z', kind: 'vent' },
      { d: 'M30 63 L44 63 L44 67 L30 67 Z', kind: 'tail' },
      { d: 'M0 64 L4 64 L4 76 L0 76 Z', kind: 'tail' },
      { d: 'M470 50 L478 49 L479 45 L471 46 Z', kind: 'amber' },
    ],
    lightH: 44,
  },
}

const car = MODELS[props.model]

// Millimetres per photo-pixel for this car, so it ends up its real length.
const k = car.length / car.lengthPx

// Ground line and left margin inside the shared 5000 x 1600 mm drawing box.
const GROUND = 1520
const MARGIN = 150

const wheels = car.axles.map((x, i) => {
  const r = car.tyres[i]
  const spokes = Array.from({ length: car.spokes }, (_, s) => {
    const angle = (s * 2 * Math.PI) / car.spokes
    return { x: Math.cos(angle) * r * 0.6, y: Math.sin(angle) * r * 0.6 }
  })
  // brake caliper (only drawn if the car has one listed): an arc behind the spokes
  const a0 = (20 * Math.PI) / 180
  const a1 = (80 * Math.PI) / 180
  const cr = r * 0.48
  const caliper = `M${x + Math.cos(a0) * cr} ${r + Math.sin(a0) * cr} A${cr} ${cr} 0 0 1 ${x + Math.cos(a1) * cr} ${r + Math.sin(a1) * cr}`
  return { x, r, arch: r + 4, spokes, caliper }
})
</script>

<template>
  <svg class="legend-car" viewBox="0 0 5000 1600" overflow="visible" aria-hidden="true">
    <defs>
      <!-- the shapes are drawn with y pointing up, so gradient stop 0 is the BOTTOM of the car -->
      <linearGradient :id="`${uid}-paint`" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" :stop-color="car.paint[0]" />
        <stop offset="55%" :stop-color="car.paint[1]" />
        <stop offset="100%" :stop-color="car.paint[2]" />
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
      <!-- wheel arches are cut out of the body -->
      <mask
        :id="`${uid}-arches`"
        maskUnits="userSpaceOnUse"
        x="-40"
        y="-40"
        :width="car.lengthPx + 80"
        height="220"
      >
        <rect x="-40" y="-40" :width="car.lengthPx + 80" height="220" fill="#fff" />
        <circle v-for="w in wheels" :key="w.x" :cx="w.x" :cy="w.r" :r="w.arch" fill="#000" />
      </mask>
    </defs>

    <!-- The car bobs gently. (This wrapper is animated; the one inside holds the scaled drawing.) -->
    <g class="legend-car__bob">
      <g :transform="`translate(${MARGIN} ${GROUND}) scale(${k} ${-k})`">
        <!-- shadow on the road -->
        <ellipse
          :cx="car.lengthPx / 2"
          cy="-1"
          :rx="car.lengthPx * 0.5"
          ry="7"
          fill="#000"
          opacity="0.28"
          :filter="`url(#${uid}-soft)`"
        />

        <!-- headlight beam (brighter at night) -->
        <path
          class="legend-car__beam"
          :d="`M${car.lengthPx - 3} ${car.lightH} L${car.lengthPx + 280} ${car.lightH - 40} L${car.lengthPx + 280} ${car.lightH + 45} Z`"
          :fill="`url(#${uid}-beam)`"
        />

        <!-- body, with the arches cut out, and a darker sill between the wheels -->
        <g :mask="`url(#${uid}-arches)`">
          <path class="legend-car__paint" :d="car.body" :fill="`url(#${uid}-paint)`" />
          <rect
            :x="wheels[0].x"
            y="16"
            :width="wheels[1].x - wheels[0].x"
            height="12"
            fill="#000"
            opacity="0.22"
          />
        </g>

        <!-- wing (painted) and its posts (dark) -->
        <path
          v-if="car.wing"
          class="legend-car__paint"
          :d="car.wing"
          :fill="`url(#${uid}-paint)`"
        />
        <path
          v-if="car.struts"
          :d="car.struts"
          stroke="#14172e"
          stroke-width="2.6"
          stroke-linecap="round"
        />

        <!-- black canopy (NSX), windows with a reflection, and the shoulder highlight line -->
        <path v-if="car.canopy" :d="car.canopy" fill="#0d1028" />
        <path
          v-for="(window, i) in car.windows"
          :key="i"
          :d="window"
          :fill="`url(#${uid}-glass)`"
        />
        <path
          :d="car.belt"
          fill="none"
          stroke="#fff"
          stroke-width="1.6"
          stroke-linecap="round"
          opacity="0.4"
        />

        <!-- vents, fuel lid, lights -->
        <path
          v-for="(extra, i) in car.extras"
          :key="`e${i}`"
          :d="extra.d"
          :class="`legend-car__${extra.kind}`"
        />

        <!-- wheels -->
        <g v-for="w in wheels" :key="`w${w.x}`">
          <circle :cx="w.x" :cy="w.r" :r="w.r" fill="#0d0f1f" />
          <circle :cx="w.x" :cy="w.r" :r="w.r * 0.68" fill="#262a40" />
          <path
            v-if="car.caliper"
            :d="w.caliper"
            fill="none"
            :stroke="car.caliper"
            :stroke-width="w.r * 0.2"
          />
          <g class="legend-car__wheel">
            <circle
              :cx="w.x"
              :cy="w.r"
              :r="w.r * 0.68"
              fill="none"
              :stroke="car.rimLip || car.rim"
              :stroke-width="w.r * 0.07"
            />
            <line
              v-for="(s, i) in w.spokes"
              :key="i"
              :x1="w.x"
              :y1="w.r"
              :x2="w.x + s.x"
              :y2="w.r + s.y"
              :stroke="car.rim"
              :stroke-width="car.spokes > 7 ? w.r * 0.06 : w.r * 0.12"
              stroke-linecap="round"
            />
          </g>
          <circle :cx="w.x" :cy="w.r" :r="w.r * 0.13" :fill="car.rimLip || car.rim" />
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
  vector-effect: non-scaling-stroke;
}

[data-theme='dark'] .legend-car__paint {
  filter: brightness(0.8);
}

.legend-car__vent {
  fill: #11132a;
  opacity: 0.75;
}

.legend-car__outline {
  fill: none;
  stroke: #000;
  stroke-opacity: 0.3;
  stroke-width: 1;
  vector-effect: non-scaling-stroke;
}

.legend-car__tail {
  fill: #ff2d45;
  filter: drop-shadow(0 0 2px #ff2d45);
}

.legend-car__head {
  fill: #fff6c2;
  filter: drop-shadow(0 0 2px #fff6c2);
}

.legend-car__amber {
  fill: #ffb020;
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
  animation: spin 0.45s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(-360deg); /* the y axis is flipped in the drawing, so this turns forwards */
  }
}
</style>
