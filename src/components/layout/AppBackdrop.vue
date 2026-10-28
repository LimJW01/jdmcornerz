<script setup>
import LegendCar from '@/components/layout/LegendCar.vue'

// The scene fixed behind every page: a touge (mountain pass) weekend drive at sunset.
// "The Four Kings" of JDM (Nissan Skyline GT-R R34, Toyota Supra A80, Mazda RX-7 FD3S, Honda NSX
// NA1) cruise in convoy while the scenery scrolls past in layers, nearest fastest (parallax).
// In the distance, headlights climb the switchbacks of Mount Fuji.
// It is only decoration: screen readers skip it (aria-hidden) and it never blocks clicks.

// Little headlight dots on the distant mountain road use SVG animation, which the page-wide
// "reduce motion" rule cannot switch off, so we check that setting here.
const reduceMotion =
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

// The winding road up the mountain (in the scene's own coordinates).
const TOUGE =
  'M960 640 C1030 628 1110 618 1100 600 C1090 582 990 578 920 566 C850 554 830 538 870 526 C930 510 1030 512 1060 498 C1085 487 1062 474 1020 466 C985 459 950 452 962 440'
</script>

<template>
  <div class="backdrop" aria-hidden="true">
    <div class="backdrop__stars"></div>

    <!-- sun, Mount Fuji and its switchback road -->
    <svg class="backdrop__scene" viewBox="0 0 1440 640" preserveAspectRatio="xMidYMax slice">
      <defs>
        <linearGradient id="bd-sun" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="var(--scene-sun-a)" />
          <stop offset="55%" stop-color="var(--scene-sun-b)" />
          <stop offset="100%" stop-color="var(--scene-sun-c)" />
        </linearGradient>
        <!-- retro stripes cut across the lower part of the sun -->
        <mask id="bd-sun-mask">
          <rect width="1440" height="640" fill="#fff" />
          <rect x="700" y="340" width="520" height="5" fill="#000" />
          <rect x="700" y="368" width="520" height="8" fill="#000" />
          <rect x="700" y="400" width="520" height="11" fill="#000" />
          <rect x="700" y="436" width="520" height="14" fill="#000" />
        </mask>
        <linearGradient id="bd-glow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="var(--scene-sun-b)" stop-opacity="0" />
          <stop offset="100%" stop-color="var(--scene-sun-b)" stop-opacity="0.35" />
        </linearGradient>
        <filter id="bd-dot" x="-300%" y="-300%" width="700%" height="700%">
          <feGaussianBlur stdDeviation="2" />
        </filter>
      </defs>

      <rect y="300" width="1440" height="340" fill="url(#bd-glow)" />

      <g mask="url(#bd-sun-mask)" style="opacity: var(--scene-sun-opacity)">
        <circle cx="960" cy="310" r="190" fill="url(#bd-sun)" />
      </g>

      <!-- Mount Fuji with its snow cap -->
      <path
        d="M560 640 C640 560 720 500 800 450 C850 418 900 380 930 372 C945 368 975 368 990 372 C1020 380 1070 418 1120 450 C1200 500 1280 560 1360 640 Z"
        style="fill: var(--scene-fuji)"
      />
      <path
        d="M930 372 C945 368 975 368 990 372 C1008 377 1030 392 1050 408 C1035 412 1025 404 1012 414 C1002 404 990 418 974 408 C962 418 948 406 936 414 C926 404 912 410 900 406 C910 392 920 378 930 372 Z"
        style="fill: var(--scene-snow)"
      />

      <!-- the touge: a road winding up the mountain, with headlights on it -->
      <path
        :d="TOUGE"
        fill="none"
        stroke-linecap="round"
        stroke-width="3"
        style="stroke: var(--scene-roadline); opacity: 0.55"
      />
      <template v-if="!reduceMotion">
        <circle r="3" fill="#fff6c2" filter="url(#bd-dot)">
          <animateMotion :path="TOUGE" dur="14s" repeatCount="indefinite" />
        </circle>
        <circle r="1.7" fill="#fff6c2">
          <animateMotion :path="TOUGE" dur="14s" repeatCount="indefinite" />
        </circle>
        <circle r="3" fill="#ff5a6e" filter="url(#bd-dot)">
          <animateMotion
            :path="TOUGE"
            dur="21s"
            keyPoints="1;0"
            keyTimes="0;1"
            calcMode="linear"
            repeatCount="indefinite"
          />
        </circle>
        <circle r="1.7" fill="#ffb0b8">
          <animateMotion
            :path="TOUGE"
            dur="21s"
            keyPoints="1;0"
            keyTimes="0;1"
            calcMode="linear"
            repeatCount="indefinite"
          />
        </circle>
      </template>
    </svg>

    <!-- far hills: the slowest layer (the strip is twice as wide as the screen and slides left) -->
    <div class="backdrop__hills">
      <svg class="backdrop__hills-track" viewBox="0 0 2880 130" preserveAspectRatio="none">
        <path
          id="bd-hill"
          d="M0 130 V80 C80 62 160 50 250 66 C340 82 400 56 500 44 C600 32 680 62 780 74 C880 86 960 52 1060 48 C1160 44 1260 70 1350 80 C1390 85 1420 82 1440 80 V130 Z"
          style="fill: var(--scene-far)"
        />
        <use href="#bd-hill" x="1440" />
      </svg>
    </div>

    <!-- trees, guardrail and road: faster the closer they are -->
    <div class="backdrop__pines backdrop__pines--far"></div>
    <div class="backdrop__pines backdrop__pines--near"></div>
    <div class="backdrop__guard"></div>
    <div class="backdrop__road"><div class="backdrop__dashes"></div></div>

    <!-- wind streaks -->
    <span class="backdrop__streak backdrop__streak--1"></span>
    <span class="backdrop__streak backdrop__streak--2"></span>
    <span class="backdrop__streak backdrop__streak--3"></span>

    <!-- The Big Three, cruising in convoy -->
    <div class="backdrop__convoy">
      <LegendCar model="gtr" class="backdrop__car backdrop__car--1" />
      <LegendCar model="supra" class="backdrop__car backdrop__car--2" />
      <LegendCar model="rx7" class="backdrop__car backdrop__car--3" />
      <LegendCar model="nsx" class="backdrop__car backdrop__car--4" />
    </div>
  </div>
</template>

<style scoped>
.backdrop {
  position: fixed;
  inset: 0;
  z-index: -1;
  overflow: hidden;
  pointer-events: none;
  /* All four cars use the same width, so they keep their true size difference to each other. */
  --car-w: clamp(84px, 19vw, 230px);
  --drift: 14px;
}

/* ---------- Stars (dark mode only) ---------- */
.backdrop__stars {
  position: absolute;
  inset: 0 0 45% 0;
  opacity: var(--scene-stars);
  background-image:
    radial-gradient(1.6px 1.6px at 8% 14%, #fff, transparent),
    radial-gradient(1.2px 1.2px at 18% 38%, #fff, transparent),
    radial-gradient(1.8px 1.8px at 27% 9%, #cfd8ff, transparent),
    radial-gradient(1.2px 1.2px at 36% 26%, #fff, transparent),
    radial-gradient(1.6px 1.6px at 47% 12%, #fff, transparent),
    radial-gradient(1.2px 1.2px at 55% 33%, #ffd9e6, transparent),
    radial-gradient(1.8px 1.8px at 64% 8%, #fff, transparent),
    radial-gradient(1.2px 1.2px at 72% 29%, #fff, transparent),
    radial-gradient(1.6px 1.6px at 81% 16%, #cfd8ff, transparent),
    radial-gradient(1.2px 1.2px at 89% 36%, #fff, transparent),
    radial-gradient(1.8px 1.8px at 95% 10%, #fff, transparent),
    radial-gradient(1.2px 1.2px at 13% 52%, #fff, transparent),
    radial-gradient(1.2px 1.2px at 41% 48%, #fff, transparent),
    radial-gradient(1.2px 1.2px at 77% 50%, #ffd9e6, transparent);
  animation: twinkle 5s ease-in-out infinite;
}

@keyframes twinkle {
  50% {
    filter: brightness(0.55);
  }
}

/* ---------- Sun, Fuji ---------- */
.backdrop__scene {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 96px;
  width: 100%;
  height: min(66vh, 660px);
}

/* ---------- Scrolling layers ---------- */
.backdrop__hills {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 70px;
  height: 130px;
  overflow: hidden;
}

.backdrop__hills-track {
  display: block;
  width: 2880px;
  height: 130px;
  animation: hills 90s linear infinite;
}

@keyframes hills {
  to {
    transform: translateX(-1440px);
  }
}

/* Trees are a repeating shape painted in the scene colour. The strip is one tile wider than the
   screen and slides left by exactly one tile, then repeats, so it never visibly jumps. */
.backdrop__pines {
  position: absolute;
  left: 0;
  width: calc(100% + 90px);
  background: var(--scene-pines);
  -webkit-mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='90' height='56' viewBox='0 0 90 56'%3E%3Cpath d='M20 56 V50 L12 50 L20 38 L14 38 L22 26 L17 26 L25 10 L33 26 L28 26 L36 38 L30 38 L38 50 L30 50 V56 Z' fill='black'/%3E%3Cpath d='M62 56 V52 L56 52 L62 42 L58 42 L64 32 L60 32 L66 20 L72 32 L68 32 L74 42 L70 42 L76 52 L70 52 V56 Z' fill='black'/%3E%3C/svg%3E");
  mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='90' height='56' viewBox='0 0 90 56'%3E%3Cpath d='M20 56 V50 L12 50 L20 38 L14 38 L22 26 L17 26 L25 10 L33 26 L28 26 L36 38 L30 38 L38 50 L30 50 V56 Z' fill='black'/%3E%3Cpath d='M62 56 V52 L56 52 L62 42 L58 42 L64 32 L60 32 L66 20 L72 32 L68 32 L74 42 L70 42 L76 52 L70 52 V56 Z' fill='black'/%3E%3C/svg%3E");
  -webkit-mask-repeat: repeat-x;
  mask-repeat: repeat-x;
  -webkit-mask-position: bottom left;
  mask-position: bottom left;
}

.backdrop__pines--far {
  bottom: 62px;
  height: 38px;
  opacity: 0.6;
  -webkit-mask-size: 54px 34px;
  mask-size: 54px 34px;
  animation: slide-54 1.6s linear infinite;
}

.backdrop__pines--near {
  bottom: 40px;
  height: 56px;
  -webkit-mask-size: 90px 56px;
  mask-size: 90px 56px;
  animation: slide-90 1s linear infinite;
}

@keyframes slide-54 {
  to {
    transform: translateX(-54px);
  }
}

@keyframes slide-90 {
  to {
    transform: translateX(-90px);
  }
}

/* guardrail: a rail with a post every 70px */
.backdrop__guard {
  position: absolute;
  left: 0;
  bottom: 30px;
  width: calc(100% + 70px);
  height: 16px;
  background:
    linear-gradient(var(--scene-guard), var(--scene-guard)) 0 3px / 100% 3px no-repeat,
    repeating-linear-gradient(90deg, var(--scene-guard) 0 3px, transparent 3px 70px);
  animation: slide-70 0.4s linear infinite;
}

@keyframes slide-70 {
  to {
    transform: translateX(-70px);
  }
}

.backdrop__road {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 32px;
  overflow: hidden;
  background: var(--scene-road);
}

/* the dashed centre line, fastest of all */
.backdrop__dashes {
  position: absolute;
  left: 0;
  top: 15px;
  width: calc(100% + 100px);
  height: 3px;
  background: repeating-linear-gradient(
    90deg,
    var(--scene-road-dash) 0 46px,
    transparent 46px 100px
  );
  animation: slide-100 0.57s linear infinite;
}

@keyframes slide-100 {
  to {
    transform: translateX(-100px);
  }
}

/* ---------- Wind streaks ---------- */
.backdrop__streak {
  position: absolute;
  left: -40vw;
  height: 2px;
  width: 34vw;
  border-radius: 2px;
  background: linear-gradient(90deg, transparent, var(--scene-streak));
  opacity: 0;
  animation: streak 9s linear infinite;
}

.backdrop__streak--1 {
  top: 24%;
  animation-duration: 8s;
}

.backdrop__streak--2 {
  top: 46%;
  width: 24vw;
  animation-duration: 11s;
  animation-delay: -4s;
}

.backdrop__streak--3 {
  top: 63%;
  animation-duration: 7s;
  animation-delay: -2s;
}

@keyframes streak {
  0% {
    transform: translateX(0);
    opacity: 0;
  }
  10%,
  90% {
    opacity: 1;
  }
  100% {
    transform: translateX(190vw);
    opacity: 0;
  }
}

/* ---------- The convoy ---------- */
.backdrop__convoy {
  position: absolute;
  inset: 0;
}

.backdrop__car {
  position: absolute;
  bottom: 4px;
  width: var(--car-w);
}

/* each car drifts a little back and forth, like cars keeping formation */
.backdrop__car--1 {
  left: 2%;
  animation: drift-a 9s ease-in-out infinite alternate;
}

.backdrop__car--2 {
  left: 26%;
  animation: drift-b 11s ease-in-out infinite alternate;
}

.backdrop__car--3 {
  left: 50%;
  animation: drift-a 8s ease-in-out -3s infinite alternate;
}

.backdrop__car--4 {
  left: 74%;
  animation: drift-b 10s ease-in-out -5s infinite alternate;
}

@keyframes drift-a {
  to {
    transform: translateX(var(--drift));
  }
}

@keyframes drift-b {
  to {
    transform: translateX(calc(var(--drift) * -1));
  }
}

@media (max-width: 700px) {
  .backdrop {
    --car-w: 23vw;
    --drift: 4px;
  }

  .backdrop__car--1 {
    left: 1%;
  }

  .backdrop__car--2 {
    left: 26%;
  }

  .backdrop__car--3 {
    left: 51%;
  }

  .backdrop__car--4 {
    left: 76%;
  }

  .backdrop__streak--2 {
    display: none;
  }
}
</style>
