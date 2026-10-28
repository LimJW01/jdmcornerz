<script setup>
// The scene fixed behind every page: a retro-futuristic Japan at sunset.
// From back to front: stars (dark mode only), a striped sun, layered hills with Mount Fuji,
// a glowing grid "road" that scrolls towards you, and a few drifting speed streaks.
// It is purely decoration, so screen readers skip it (aria-hidden), and it never blocks clicks.
</script>

<template>
  <div class="backdrop" aria-hidden="true">
    <div class="backdrop__stars"></div>

    <svg class="backdrop__scene" viewBox="0 0 1440 640" preserveAspectRatio="xMidYMax slice">
      <defs>
        <linearGradient id="bd-sun" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="var(--scene-sun-a)" />
          <stop offset="55%" stop-color="var(--scene-sun-b)" />
          <stop offset="100%" stop-color="var(--scene-sun-c)" />
        </linearGradient>
        <!-- retro stripes: the lower part of the sun is cut by thicker and thicker lines -->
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
      </defs>

      <!-- horizon glow -->
      <rect y="300" width="1440" height="340" fill="url(#bd-glow)" />

      <!-- the sun -->
      <g
        mask="url(#bd-sun-mask)"
        :opacity="`var(--scene-sun-opacity)`"
        style="opacity: var(--scene-sun-opacity)"
      >
        <circle cx="960" cy="310" r="190" fill="url(#bd-sun)" />
      </g>

      <!-- far hills -->
      <path
        d="M0 640 V470 C90 440 160 420 250 440 C330 458 380 430 470 410 C560 392 620 420 700 440 C800 462 900 430 1010 440 C1120 450 1190 420 1280 410 C1350 402 1400 420 1440 430 V640 Z"
        style="fill: var(--scene-far)"
      />
      <!-- Mount Fuji -->
      <path
        d="M560 640 C640 560 720 500 800 450 C850 418 900 380 930 372 C945 368 975 368 990 372 C1020 380 1070 418 1120 450 C1200 500 1280 560 1360 640 Z"
        style="fill: var(--scene-fuji)"
      />
      <!-- snow cap -->
      <path
        d="M930 372 C945 368 975 368 990 372 C1008 377 1030 392 1050 408 C1035 412 1025 404 1012 414 C1002 404 990 418 974 408 C962 418 948 406 936 414 C926 404 912 410 900 406 C910 392 920 378 930 372 Z"
        style="fill: var(--scene-snow)"
      />
      <!-- near hills -->
      <path
        d="M0 640 V540 C100 515 190 500 290 520 C390 540 450 520 560 505 C680 490 760 530 880 545 C1000 560 1090 520 1200 510 C1300 502 1380 520 1440 535 V640 Z"
        style="fill: var(--scene-near)"
      />
    </svg>

    <!-- the glowing road: a grid seen in perspective, scrolling towards you -->
    <div class="backdrop__floor">
      <div class="backdrop__grid"></div>
    </div>

    <!-- speed streaks drifting across the sky -->
    <span class="backdrop__streak backdrop__streak--1"></span>
    <span class="backdrop__streak backdrop__streak--2"></span>
    <span class="backdrop__streak backdrop__streak--3"></span>
    <span class="backdrop__streak backdrop__streak--4"></span>
  </div>
</template>

<style scoped>
.backdrop {
  position: fixed;
  inset: 0;
  z-index: -1;
  overflow: hidden;
  pointer-events: none;
}

/* ---------- Stars (only visible in dark mode) ---------- */
.backdrop__stars {
  position: absolute;
  inset: 0 0 40% 0;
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

/* ---------- Sun and hills ---------- */
.backdrop__scene {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 18vh;
  width: 100%;
  height: min(64vh, 640px);
}

/* ---------- The road ---------- */
.backdrop__floor {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 18vh;
  overflow: hidden;
  perspective: 260px;
  background: linear-gradient(to bottom, var(--scene-floor), transparent);
  /* the road fades into the horizon */
  -webkit-mask-image: linear-gradient(to bottom, transparent 0%, #000 55%);
  mask-image: linear-gradient(to bottom, transparent 0%, #000 55%);
}

.backdrop__grid {
  position: absolute;
  left: -50%;
  right: -50%;
  top: 0;
  height: 200%;
  background-image:
    linear-gradient(var(--scene-grid) 2px, transparent 2px),
    linear-gradient(90deg, var(--scene-grid) 2px, transparent 2px);
  background-size: 64px 64px;
  transform-origin: top center;
  transform: rotateX(68deg);
  animation: road 1.6s linear infinite;
}

@keyframes road {
  to {
    background-position: 0 64px;
  }
}

/* ---------- Speed streaks ---------- */
.backdrop__streak {
  position: absolute;
  left: -40vw;
  height: 2px;
  width: 38vw;
  border-radius: 2px;
  background: linear-gradient(90deg, transparent, var(--scene-streak));
  opacity: 0;
  animation: streak 9s linear infinite;
}

.backdrop__streak--1 {
  top: 22%;
  animation-duration: 8s;
}

.backdrop__streak--2 {
  top: 41%;
  width: 26vw;
  animation-duration: 11s;
  animation-delay: -4s;
}

.backdrop__streak--3 {
  top: 58%;
  animation-duration: 7s;
  animation-delay: -2s;
}

.backdrop__streak--4 {
  top: 72%;
  width: 30vw;
  animation-duration: 13s;
  animation-delay: -7s;
}

@keyframes streak {
  0% {
    transform: translateX(0);
    opacity: 0;
  }
  10% {
    opacity: 1;
  }
  90% {
    opacity: 1;
  }
  100% {
    transform: translateX(190vw);
    opacity: 0;
  }
}

@media (max-width: 700px) {
  .backdrop__streak--2,
  .backdrop__streak--4 {
    display: none;
  }
}
</style>
