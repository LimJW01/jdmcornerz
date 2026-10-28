<script setup>
import { useId } from 'vue'

// "The Four Kings" of JDM, drawn side-on from their real dimensions:
//   gtr   = Nissan Skyline GT-R (R34)   4600 mm long, 1360 mm high, wheelbase 2665 mm
//   supra = Toyota Supra (A80 / MK4)    4515 mm long, 1275 mm high, wheelbase 2550 mm
//   rx7   = Mazda RX-7 (FD3S)           4285 mm long, 1230 mm high, wheelbase 2425 mm
//   nsx   = Honda NSX (NA1)             4405 mm long, 1170 mm high, wheelbase 2530 mm
//
// Every shape is written in millimetres: x from the rear bumper (0) forwards, y up from the ground (0).
// All four cars share one scale, so their real size differences show (the NSX sits lowest).
const props = defineProps({
  model: {
    type: String,
    required: true,
    validator: (v) => ['gtr', 'supra', 'rx7', 'nsx'].includes(v),
  },
})

const uid = useId()

const MODELS = {
  // Bayside Blue. Upright, square tail; long flat boot; big GT wing; vent behind the front wheel.
  gtr: {
    length: 4600,
    paint: ['#123a8a', '#1f52b8', '#4d86e8'],
    axles: [1005, 3670],
    tyres: [332, 332],
    spokes: 6,
    body:
      'M80 240 L20 330 C5 380 0 450 0 520 L0 760 C0 790 10 810 20 820 L25 990 C28 1005 40 1012 60 1012 ' +
      'L1020 1040 C1150 1050 1300 1120 1500 1250 C1580 1300 1660 1340 1780 1352 L2600 1360 ' +
      'C2680 1358 2740 1340 2800 1300 L3320 990 C3360 975 3420 970 3480 968 L4300 905 ' +
      'C4420 896 4520 870 4560 820 C4590 780 4600 720 4600 650 L4598 420 C4596 360 4580 300 4540 260 ' +
      'L4400 235 Z',
    windows: [
      'M3230 1000 L2790 1290 C2740 1320 2680 1330 2600 1332 L2240 1336 L2240 1030 Z',
      'M2150 1336 L1800 1330 C1700 1320 1600 1280 1500 1205 L1440 1080 L2150 1040 Z',
    ],
    belt: 'M4470 860 C3800 925 2500 965 40 990',
    wing: 'M5 1180 L380 1150 C392 1150 398 1160 398 1172 L392 1196 L18 1238 C8 1238 2 1230 2 1220 Z',
    struts: 'M110 1015 L118 1190 M300 1028 L306 1170',
    extras: [
      { d: 'M3195 600 L3255 600 L3300 770 L3240 770 Z', kind: 'vent' },
      { d: 'M0 845 L38 845 L40 965 L4 965 Z', kind: 'tail' },
      { d: 'M4470 865 L4575 828 L4594 760 L4485 795 Z', kind: 'head' },
    ],
    lightY: 640,
  },

  // Orange. Rounded bubble cabin, long curved bonnet, tall hoop wing on swept uprights.
  supra: {
    length: 4515,
    paint: ['#b8410a', '#e8661c', '#ff9a4d'],
    axles: [1000, 3550],
    tyres: [318, 318],
    spokes: 5,
    body:
      'M90 255 L25 340 C8 400 0 470 2 540 C5 640 15 720 30 790 C45 870 60 940 80 985 ' +
      'C100 1010 140 1020 200 1022 L820 1030 C950 1040 1100 1100 1300 1190 C1500 1255 1700 1278 1950 1280 ' +
      'C2200 1281 2380 1268 2520 1235 L3150 935 C3220 915 3300 905 3380 898 C3800 860 4150 800 4380 730 ' +
      'C4460 700 4510 650 4515 580 C4515 480 4500 380 4460 300 C4430 260 4380 250 4300 248 Z',
    windows: [
      'M3080 955 L2520 1210 C2420 1240 2300 1250 2200 1252 L2010 1254 L2010 1020 Z',
      'M1930 1254 C1750 1250 1550 1230 1380 1170 L1300 1100 C1500 1060 1700 1040 1930 1030 Z',
    ],
    belt: 'M4380 765 C3600 875 2600 945 1500 1005 C900 1020 400 1005 150 995',
    // the hoop wing: a blade almost as high as the roof, on long fins that sweep up and forwards
    wing: 'M30 1222 C200 1252 470 1252 680 1218 L672 1188 C470 1214 210 1214 40 1190 Z',
    struts: '',
    uprights: 'M95 1012 C150 1070 230 1150 330 1200 L470 1196 C390 1160 300 1095 235 1020 Z',
    extras: [
      { d: 'M15 820 C30 870 45 920 70 970 L125 960 C100 920 85 870 75 820 Z', kind: 'tail' },
      {
        d: 'M4290 760 C4370 738 4440 712 4485 682 L4475 642 C4420 672 4350 700 4275 722 Z',
        kind: 'head',
      },
    ],
    lightY: 600,
  },

  // Competition Yellow. Very low curvy body: front fender crest higher than the bonnet,
  // long sloping glass hatch, small hoop wing, round tail lights, vent behind the front wheel.
  rx7: {
    length: 4285,
    paint: ['#b98a00', '#f2c418', '#ffe066'],
    axles: [1000, 3425],
    tyres: [316, 316],
    spokes: 5,
    body:
      'M90 230 L30 320 C10 380 0 450 2 520 C4 640 15 760 35 860 C50 920 70 950 110 962 L300 975 ' +
      'C600 1000 950 1060 1300 1140 C1550 1190 1800 1225 2050 1230 C2250 1232 2400 1215 2500 1185 ' +
      'L3000 905 C3080 880 3150 845 3250 828 C3380 815 3520 818 3640 800 C3880 770 4100 700 4220 625 ' +
      'C4265 590 4285 545 4285 490 C4285 400 4260 320 4200 260 C4170 230 4120 220 4060 218 Z',
    windows: [
      'M2950 920 L2490 1170 C2420 1195 2330 1205 2250 1207 L1960 1210 L1960 1000 Z',
      // the rear quarter window tapers to a point along the hatch
      'M1880 1210 C1650 1203 1400 1172 1120 1100 C1350 1050 1620 1012 1880 1000 Z',
    ],
    // a wavy shoulder line: over the front wheel, dipping at the door, up over the rear haunch
    belt: 'M4150 655 C3850 735 3600 790 3400 815 C3000 860 2500 900 2000 925 C1500 950 1250 990 1000 995 C700 1000 400 975 120 958',
    wing: 'M40 1075 C150 1092 300 1090 420 1065 L410 1045 C300 1063 160 1063 50 1053 Z',
    struts: 'M140 965 L150 1052 M325 976 L328 1050',
    extras: [
      { d: 'M3010 560 L3060 560 L3085 700 L3035 700 Z', kind: 'vent' },
      { d: 'M10 820 C20 860 30 900 50 935 L98 930 C78 895 66 860 60 820 Z', kind: 'tail' },
      { d: 'M4195 560 L4272 538 L4276 498 L4198 516 Z', kind: 'amber' },
    ],
    lightY: 520,
  },

  // Formula Red with the black canopy. Mid-engine: cab set far forward, short roof, long rear deck
  // with sail panels, integrated tail spoiler, side air intake behind the door, very low nose.
  nsx: {
    length: 4405,
    paint: ['#8f0d1d', '#d0172b', '#ff5a68'],
    axles: [955, 3485],
    tyres: [316, 293],
    spokes: 7,
    body:
      'M80 240 L25 320 C8 380 0 450 0 520 L0 860 C0 920 10 960 40 985 C80 1005 140 1012 220 1008 ' +
      'C300 1000 360 985 420 975 L1200 1000 C1450 1060 1700 1130 1900 1160 C2050 1172 2250 1172 2400 1160 ' +
      'C2480 1150 2550 1125 2620 1090 L3200 860 C3280 830 3380 810 3480 790 C3700 760 3950 700 4150 640 ' +
      'C4300 600 4380 560 4400 500 C4405 420 4390 330 4340 270 C4300 235 4240 222 4180 220 Z',
    windows: [
      'M3150 880 L2600 1095 C2530 1128 2450 1145 2380 1150 L2000 1152 C1850 1150 1720 1120 1620 1080 ' +
        'L1600 960 C2100 930 2700 900 3150 880 Z',
    ],
    belt: 'M4300 605 C3700 745 3200 822 2600 862 C1800 902 900 962 220 992',
    wing: '',
    struts: '',
    extras: [
      {
        d: 'M1560 600 C1660 640 1760 720 1810 845 L1680 860 C1660 770 1620 690 1540 630 Z',
        kind: 'vent',
      },
      { d: 'M0 875 L62 875 L52 965 L6 955 Z', kind: 'tail' },
      { d: 'M4320 560 L4396 540 L4400 500 L4325 518 Z', kind: 'amber' },
    ],
    lightY: 520,
  },
}

const car = MODELS[props.model]

// Ground line and left margin inside the drawing box (in mm).
const GROUND = 1520
const MARGIN = 150

// Five, six or seven spokes depending on the car's classic wheels.
function spokesFor(radius) {
  return Array.from({ length: car.spokes }, (_, i) => {
    const angle = (i * 2 * Math.PI) / car.spokes
    return { x: Math.cos(angle) * radius, y: Math.sin(angle) * radius }
  })
}

const wheels = car.axles.map((x, i) => {
  const r = car.tyres[i]
  return { x, r, arch: r + 46, spokes: spokesFor(r * 0.58) }
})
</script>

<template>
  <svg class="legend-car" viewBox="0 0 5000 1600" overflow="visible" aria-hidden="true">
    <defs>
      <!-- the shapes are drawn upside down (y up), so gradient stop 0 is the BOTTOM of the car -->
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
      <filter :id="`${uid}-soft`" x="-20%" y="-200%" width="140%" height="500%">
        <feGaussianBlur stdDeviation="45" />
      </filter>
      <!-- wheel arches are cut out of the body -->
      <mask
        :id="`${uid}-arches`"
        maskUnits="userSpaceOnUse"
        x="-200"
        y="-400"
        width="5400"
        height="2200"
      >
        <rect x="-200" y="-400" width="5400" height="2200" fill="#fff" />
        <circle v-for="w in wheels" :key="w.x" :cx="w.x" :cy="w.r" :r="w.arch" fill="#000" />
      </mask>
    </defs>

    <!-- The car bobs gently. (This wrapper is animated; the one inside holds the mm drawing.) -->
    <g class="legend-car__bob">
      <g :transform="`translate(${MARGIN} ${GROUND}) scale(1 -1)`">
        <!-- shadow on the road -->
        <ellipse
          :cx="car.length / 2"
          cy="-10"
          :rx="car.length * 0.5"
          ry="70"
          fill="#000"
          opacity="0.28"
          :filter="`url(#${uid}-soft)`"
        />

        <!-- headlight beam (brighter at night) -->
        <path
          class="legend-car__beam"
          :d="`M${car.length - 30} ${car.lightY} L${car.length + 2600} ${car.lightY - 380} L${car.length + 2600} ${car.lightY + 420} Z`"
          :fill="`url(#${uid}-beam)`"
        />

        <!-- body, with the arches cut out -->
        <g :mask="`url(#${uid}-arches)`">
          <path class="legend-car__paint" :d="car.body" :fill="`url(#${uid}-paint)`" />
          <!-- darker sill between the wheels -->
          <rect
            :x="wheels[0].x"
            y="210"
            :width="wheels[1].x - wheels[0].x"
            height="110"
            fill="#000"
            opacity="0.22"
          />
        </g>

        <!-- wing (painted), its supports (dark) -->
        <path v-if="car.uprights" :d="car.uprights" :fill="`url(#${uid}-paint)`" />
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
          stroke-width="38"
          stroke-linecap="round"
        />

        <!-- windows with a reflection, and the shoulder highlight line -->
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
          stroke-width="20"
          stroke-linecap="round"
          opacity="0.4"
        />

        <!-- vents, lights -->
        <path
          v-for="(extra, i) in car.extras"
          :key="`e${i}`"
          :d="extra.d"
          :class="`legend-car__${extra.kind}`"
        />

        <!-- wheels -->
        <g v-for="w in wheels" :key="`w${w.x}`">
          <circle :cx="w.x" :cy="w.r" :r="w.r" fill="#0d0f1f" />
          <circle :cx="w.x" :cy="w.r" :r="w.r * 0.66" fill="#2a2f48" />
          <g class="legend-car__wheel">
            <circle
              :cx="w.x"
              :cy="w.r"
              :r="w.r * 0.66"
              fill="none"
              stroke="#d6dbea"
              stroke-width="20"
            />
            <line
              v-for="(s, i) in w.spokes"
              :key="i"
              :x1="w.x"
              :y1="w.r"
              :x2="w.x + s.x"
              :y2="w.r + s.y"
              stroke="#d6dbea"
              stroke-width="30"
              stroke-linecap="round"
            />
          </g>
          <circle :cx="w.x" :cy="w.r" :r="w.r * 0.13" fill="#d6dbea" />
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
