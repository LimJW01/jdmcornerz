<script setup>
import { t } from '@/shared/composables/useLanguage'
// The JDM Cornerz logo: a turbocharger seen from the front (the snail-shaped housing with its
// outlet flange, and the compressor wheel inside) next to the name. It is drawn in one colour,
// the colour of the text around it, so it works on white, on black and in dark mode.

// Centre of the turbo inside the drawing.
const CX = 28
const CY = 36

// Seven curved compressor blades, sweeping out from the hub.
function polar(radius, angle) {
  return `${(CX + radius * Math.cos(angle)).toFixed(2)} ${(CY + radius * Math.sin(angle)).toFixed(2)}`
}

const blades = Array.from({ length: 7 }, (_, i) => {
  const a = (i * 2 * Math.PI) / 7
  return `M${polar(3.8, a)} Q${polar(8, a + 0.5)} ${polar(10, a + 1.05)}`
}).join(' ')

// The housing with a round hole for the wheel (cut out by fill-rule="evenodd").
const housing =
  `M${CX} 16 H51.5 V27 H45.9 A20 20 0 1 1 ${CX} 16 Z ` +
  `M${CX - 13} ${CY} a13 13 0 1 0 26 0 a13 13 0 1 0 -26 0 Z`
</script>

<template>
  <span class="logo">
    <svg class="logo__mark" viewBox="7 12 51 45" aria-hidden="true">
      <rect x="53" y="13" width="4.5" height="17" fill="currentColor" />
      <path :d="housing" fill="currentColor" fill-rule="evenodd" />
      <g class="logo__wheel" :style="{ transformOrigin: `${CX}px ${CY}px` }">
        <path
          :d="blades"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
        />
        <circle :cx="CX" :cy="CY" r="3" fill="currentColor" />
      </g>
    </svg>
    <span class="logo__name">{{ t('JDM Cornerz') }}</span>
  </span>
</template>

<style scoped>
.logo {
  display: inline-flex;
  align-items: center;
  gap: 10px;
}

.logo__mark {
  height: 26px;
  flex-shrink: 0;
}

.logo__name {
  font-family: var(--font-display);
  font-size: 14px;
  letter-spacing: -0.02em;
  white-space: nowrap;
}

/* the turbo's wheel turns as the page is scrolled */
@supports (animation-timeline: scroll()) {
  .logo__wheel {
    animation: spin linear;
    animation-timeline: scroll(root);
  }
}
</style>
