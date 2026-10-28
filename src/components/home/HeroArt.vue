<script setup>
import { BadgeCheck, Cog, Star } from 'lucide-vue-next'

// The hero illustration: a glowing tachometer with a sports car underneath.
// Everything is drawn with SVG shapes, so it stays sharp at any size and needs no image files.

const CX = 260 // centre of the dial
const CY = 205
const RING_RADIUS = 140
const CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS
const SWEEP = CIRCUMFERENCE * 0.75 // the dial covers 270 degrees
const FILL = SWEEP * 0.78 // how far the glowing arc reaches
const NEEDLE_END_DEG = 135 + 0.78 * 270 // where the needle ends up

// Ticks around the dial: every 4th is a big tick with a number (0 to 8).
function pointOnDial(deg, radius) {
  const rad = (deg * Math.PI) / 180
  return { x: CX + radius * Math.cos(rad), y: CY + radius * Math.sin(rad) }
}

const ticks = Array.from({ length: 33 }, (_, i) => {
  const deg = 135 + i * (270 / 32)
  const major = i % 4 === 0
  const from = pointOnDial(deg, 124)
  const to = pointOnDial(deg, major ? 106 : 114)
  const label = major ? pointOnDial(deg, 86) : null
  return { major, from, to, label, text: i / 4 }
})
</script>

<template>
  <div class="hero-art">
    <svg viewBox="0 0 520 430" role="img" aria-label="Tachometer and sports car illustration">
      <defs>
        <linearGradient id="arc" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stop-color="#ffffff" />
          <stop offset="60%" stop-color="#ffd6a8" />
          <stop offset="100%" stop-color="#ff9f4a" />
        </linearGradient>
        <linearGradient id="body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#ffffff" />
          <stop offset="100%" stop-color="#e9d5ff" />
        </linearGradient>
        <linearGradient id="speed" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0" />
          <stop offset="100%" stop-color="#ffffff" stop-opacity="0.8" />
        </linearGradient>
        <radialGradient id="underglow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stop-color="#ffb066" stop-opacity="0.9" />
          <stop offset="100%" stop-color="#ffb066" stop-opacity="0" />
        </radialGradient>
        <filter id="soft" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
      </defs>

      <!-- Dial plate and slowly turning dotted ring -->
      <circle
        :cx="CX"
        :cy="CY"
        r="170"
        fill="rgba(255,255,255,0.08)"
        stroke="rgba(255,255,255,0.22)"
      />
      <circle
        class="spin"
        :cx="CX"
        :cy="CY"
        r="182"
        fill="none"
        stroke="rgba(255,255,255,0.45)"
        stroke-width="2"
        stroke-dasharray="2 12"
        stroke-linecap="round"
      />

      <!-- The dial track, and the glowing arc that fills up when the page opens -->
      <circle
        :cx="CX"
        :cy="CY"
        :r="RING_RADIUS"
        fill="none"
        stroke="rgba(255,255,255,0.2)"
        stroke-width="14"
        stroke-linecap="round"
        :stroke-dasharray="`${SWEEP} ${CIRCUMFERENCE}`"
        :transform="`rotate(135 ${CX} ${CY})`"
      />
      <circle
        class="arc"
        :cx="CX"
        :cy="CY"
        :r="RING_RADIUS"
        fill="none"
        stroke="url(#arc)"
        stroke-width="14"
        stroke-linecap="round"
        :style="{ '--fill': `${FILL} ${CIRCUMFERENCE}` }"
        :transform="`rotate(135 ${CX} ${CY})`"
      />

      <!-- Tick marks and numbers -->
      <g stroke="#fff" stroke-linecap="round">
        <line
          v-for="(tick, i) in ticks"
          :key="i"
          :x1="tick.from.x"
          :y1="tick.from.y"
          :x2="tick.to.x"
          :y2="tick.to.y"
          :stroke-width="tick.major ? 3 : 1.5"
          :opacity="tick.major ? 1 : 0.55"
        />
      </g>
      <g
        fill="#fff"
        font-family="Sora Variable, sans-serif"
        font-size="17"
        font-weight="700"
        text-anchor="middle"
      >
        <text
          v-for="(tick, i) in ticks.filter((t) => t.major)"
          :key="i"
          :x="tick.label.x"
          :y="tick.label.y + 6"
        >
          {{ tick.text }}
        </text>
      </g>

      <!-- Needle -->
      <g
        class="needle"
        :style="{ '--end': `${NEEDLE_END_DEG}deg`, transformOrigin: `${CX}px ${CY}px` }"
      >
        <line
          :x1="CX - 22"
          :y1="CY"
          :x2="CX + 104"
          :y2="CY"
          stroke="#fff"
          stroke-width="4"
          stroke-linecap="round"
        />
        <line
          :x1="CX + 60"
          :y1="CY"
          :x2="CX + 104"
          :y2="CY"
          stroke="#ff9f4a"
          stroke-width="4"
          stroke-linecap="round"
        />
      </g>
      <circle :cx="CX" :cy="CY" r="14" fill="#fff" />
      <circle :cx="CX" :cy="CY" r="6" fill="#b3123f" />
      <text
        :x="CX"
        :y="CY + 54"
        fill="#fff"
        opacity="0.85"
        font-size="12"
        letter-spacing="3"
        text-anchor="middle"
        font-family="Sora Variable, sans-serif"
      >
        x1000 RPM
      </text>

      <!-- Speed lines and the car -->
      <g stroke="url(#speed)" stroke-width="3" stroke-linecap="round">
        <line x1="20" y1="372" x2="120" y2="372" />
        <line x1="50" y1="388" x2="140" y2="388" />
        <line x1="10" y1="404" x2="110" y2="404" />
      </g>

      <g transform="translate(115 322)">
        <ellipse cx="150" cy="70" rx="150" ry="14" fill="url(#underglow)" filter="url(#soft)" />
        <!-- body -->
        <path
          d="M6 58 C6 49 17 45 38 42 L84 22 C98 16 120 12 148 12 C176 12 200 19 218 31 L256 39 C278 43 294 49 294 58 L294 63 L6 63 Z"
          fill="url(#body)"
        />
        <!-- windows -->
        <path d="M92 27 C104 21 124 18 146 18 L146 38 L74 39 Z" fill="#5b21b6" opacity="0.65" />
        <path d="M156 18 C176 19 194 25 206 34 L156 38 Z" fill="#5b21b6" opacity="0.65" />
        <!-- stripe, headlight and tail light -->
        <path
          d="M30 52 L270 52"
          stroke="#d62839"
          stroke-width="3"
          stroke-linecap="round"
          opacity="0.85"
        />
        <path d="M272 46 L292 52 L272 54 Z" fill="#fff6c8" />
        <path d="M8 50 L16 48 L16 54 L8 55 Z" fill="#ff4d5e" />
        <!-- wheels -->
        <g>
          <circle cx="68" cy="63" r="17" fill="#1b1340" stroke="#fff" stroke-width="3" />
          <circle cx="68" cy="63" r="7" fill="#fff" />
          <circle cx="234" cy="63" r="17" fill="#1b1340" stroke="#fff" stroke-width="3" />
          <circle cx="234" cy="63" r="7" fill="#fff" />
        </g>
      </g>
    </svg>

    <!-- Floating glass labels -->
    <div class="chip chip--one"><BadgeCheck :size="16" /> Verified workshops</div>
    <div class="chip chip--two"><Star :size="16" /> 4.9 customer rating</div>
    <div class="chip chip--three"><Cog :size="16" /> Rare half-cut parts</div>
  </div>
</template>

<style scoped>
.hero-art {
  position: relative;
  width: 100%;
  max-width: 520px;
  margin: 0 auto;
}

/* Only the big illustration, not the small icons inside the floating labels. */
.hero-art > svg {
  width: 100%;
  height: auto;
  display: block;
  overflow: visible;
  filter: drop-shadow(0 18px 30px rgba(40, 0, 70, 0.35));
}

.spin {
  transform-origin: 260px 205px;
  animation: spin 80s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* The glowing arc fills up from empty. */
.arc {
  animation: fill-arc 1.6s cubic-bezier(0.2, 0.8, 0.2, 1) 0.3s backwards;
  stroke-dasharray: var(--fill);
}

@keyframes fill-arc {
  from {
    stroke-dasharray: 0 900;
  }
}

/* The needle swings up, overshoots a little, and settles. */
.needle {
  animation: needle 1.9s cubic-bezier(0.3, 1.2, 0.4, 1) 0.3s backwards;
  transform: rotate(var(--end));
}

@keyframes needle {
  from {
    transform: rotate(135deg);
  }
}

.chip {
  position: absolute;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  border-radius: var(--radius-pill);
  background: rgba(255, 255, 255, 0.18);
  border: 1px solid rgba(255, 255, 255, 0.4);
  -webkit-backdrop-filter: blur(10px);
  backdrop-filter: blur(10px);
  color: #fff;
  font-size: 12.5px;
  font-weight: 600;
  white-space: nowrap;
  box-shadow: 0 6px 18px rgba(30, 0, 60, 0.25);
  animation: float 6s ease-in-out infinite;
}

.chip--one {
  top: 6%;
  left: -2%;
}

.chip--two {
  top: 38%;
  right: -4%;
  animation-delay: -2s;
}

.chip--three {
  bottom: 24%;
  left: -4%;
  animation-delay: -4s;
}

@keyframes float {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-8px);
  }
}

@media (max-width: 520px) {
  .chip--two {
    right: 0;
  }

  .chip--one,
  .chip--three {
    left: 0;
  }
}
</style>
