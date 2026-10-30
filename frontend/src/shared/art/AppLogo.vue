<script setup>
import { useId } from 'vue'

// The JDM Cornerz logo: a turbocharger seen from the front.
//   - the snail-shaped compressor housing, with its outlet pipe and bolted flange
//   - the compressor wheel inside, which slowly spins (and spools up faster on hover)
// It is drawn with SVG shapes, so it is sharp at any size.
//   size="md" for the header, size="lg" for bigger spots.
defineProps({
  size: { type: String, default: 'md', validator: (v) => ['md', 'lg'].includes(v) },
  tagline: { type: Boolean, default: false },
})

// Each logo on the page needs its own gradient names, or several logos would clash.
const uid = useId()

// Centre of the turbo inside the 64 x 64 tile.
const CX = 28
const CY = 36

// Seven curved compressor blades, sweeping out from the hub.
function polar(radius, angle) {
  return `${(CX + radius * Math.cos(angle)).toFixed(2)} ${(CY + radius * Math.sin(angle)).toFixed(2)}`
}

const blades = Array.from({ length: 7 }, (_, i) => {
  const a = (i * 2 * Math.PI) / 7
  return `M${polar(3.8, a)} Q${polar(9, a + 0.5)} ${polar(11.4, a + 1.05)}`
})
</script>

<template>
  <span class="logo" :class="`logo--${size}`">
    <svg class="logo__mark" viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient :id="`${uid}-tile`" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#1d2252" />
          <stop offset="100%" stop-color="#0b0e2a" />
        </linearGradient>
        <linearGradient :id="`${uid}-housing`" x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stop-color="#ff9a4a" />
          <stop offset="50%" stop-color="#e11d48" />
          <stop offset="100%" stop-color="#8e1652" />
        </linearGradient>
        <radialGradient :id="`${uid}-inlet`" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stop-color="#1b2160" />
          <stop offset="100%" stop-color="#080a22" />
        </radialGradient>
        <filter :id="`${uid}-glow`" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="1.4" />
        </filter>
      </defs>

      <!-- dark rounded tile with a fine edge -->
      <rect width="64" height="64" rx="17" :fill="`url(#${uid}-tile)`" />
      <rect
        x="0.5"
        y="0.5"
        width="63"
        height="63"
        rx="16.5"
        fill="none"
        stroke="rgba(255,255,255,0.15)"
      />

      <!-- outlet flange with two bolts -->
      <rect x="50.5" y="13" width="6.5" height="17" rx="1.6" fill="#ffb27a" />
      <circle cx="53.75" cy="16.6" r="1.05" fill="#8a2a14" />
      <circle cx="53.75" cy="26.4" r="1.05" fill="#8a2a14" />

      <!-- the snail-shaped compressor housing and its outlet pipe -->
      <path
        :d="`M${CX} 16 H51.5 V27 H45.9 A20 20 0 1 1 ${CX} 16 Z`"
        :fill="`url(#${uid}-housing)`"
      />
      <!-- the spiral of the housing, and a highlight along its top edge -->
      <path
        d="M43.5 41.6 A16.5 16.5 0 1 1 30.9 19.75"
        fill="none"
        stroke="rgba(255,255,255,0.35)"
        stroke-width="1"
      />
      <path
        d="M11.5 27 A19 19 0 0 1 24 17.4"
        fill="none"
        stroke="rgba(255,255,255,0.55)"
        stroke-width="1.4"
        stroke-linecap="round"
      />

      <!-- the air inlet, with a bright lip -->
      <circle :cx="CX" :cy="CY" r="12.6" :fill="`url(#${uid}-inlet)`" />
      <circle :cx="CX" :cy="CY" r="12.6" fill="none" stroke="#ffd2a8" stroke-width="1.4" />

      <!-- the compressor wheel: glowing blades around a hub -->
      <g class="logo__impeller" :style="{ transformOrigin: `${CX}px ${CY}px` }">
        <g :filter="`url(#${uid}-glow)`" opacity="0.8">
          <path
            v-for="(d, i) in blades"
            :key="`g${i}`"
            :d="d"
            fill="none"
            stroke="#7cf3ff"
            stroke-width="2"
            stroke-linecap="round"
          />
        </g>
        <path
          v-for="(d, i) in blades"
          :key="i"
          :d="d"
          fill="none"
          stroke="#bff9ff"
          stroke-width="1.6"
          stroke-linecap="round"
        />
        <circle :cx="CX" :cy="CY" r="3.3" fill="#eef1ff" />
        <circle :cx="CX" :cy="CY" r="1.2" fill="#1d2252" />
      </g>
    </svg>

    <span class="logo__text">
      <span class="logo__name"><b>JDM</b><i>CORNERZ</i></span>
      <small v-if="tagline">MALAYSIA</small>
    </span>
  </span>
</template>

<style scoped>
.logo {
  display: inline-flex;
  align-items: center;
  gap: 11px;
  color: var(--color-text);
}

.logo__mark {
  height: 42px;
  width: 42px;
  flex-shrink: 0;
  border-radius: 12px;
  box-shadow: 0 6px 16px rgba(29, 34, 82, 0.35);
}

/* the turbo slowly spins; it "spools up" when you point at the logo */
.logo__impeller {
  animation: spool 4s linear infinite;
}

.logo:hover .logo__impeller {
  animation-duration: 0.5s;
}

@keyframes spool {
  to {
    transform: rotate(360deg);
  }
}

.logo__text {
  display: flex;
  flex-direction: column;
  line-height: 1;
}

.logo__name {
  display: inline-flex;
  align-items: baseline;
  gap: 6px;
  font-family: var(--font-heading);
  font-size: 17px;
  white-space: nowrap;
}

.logo__name b {
  font-weight: 800;
  letter-spacing: 0.01em;
}

.logo__name i {
  font-style: normal;
  font-weight: 500;
  letter-spacing: 0.18em;
  background: var(--gradient-brand);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}

.logo__text small {
  margin-top: 6px;
  font-size: 9px;
  font-weight: 600;
  letter-spacing: 0.42em;
  color: var(--color-text-muted);
}

.logo--lg .logo__mark {
  height: 56px;
  width: 56px;
  border-radius: 15px;
}

.logo--lg .logo__name {
  font-size: 23px;
}

/* Phones: a touch smaller so the buttons next to the logo still fit. */
@media (max-width: 480px) {
  .logo--md {
    gap: 9px;
  }

  .logo--md .logo__mark {
    height: 36px;
    width: 36px;
  }

  .logo--md .logo__name {
    font-size: 15px;
    gap: 5px;
  }

  .logo--md .logo__name i {
    letter-spacing: 0.14em;
  }
}
</style>
