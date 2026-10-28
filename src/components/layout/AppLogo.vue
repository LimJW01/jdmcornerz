<script setup>
import { useId } from 'vue'

// The JDM Cornerz "JC" monogram, built from two things you see on every race-track corner:
//   C = a red-and-white racing kerb, curving round the corner
//   J = the glowing racing line a driver takes through it, passing in front of the kerb
// It is drawn with SVG shapes, so it is sharp at any size.
//   size="md" for the header, size="lg" for bigger spots.
defineProps({
  size: { type: String, default: 'md', validator: (v) => ['md', 'lg'].includes(v) },
  tagline: { type: Boolean, default: false },
})

// Each logo on the page needs its own gradient names, or several logos would clash.
const uid = useId()

// C: three-quarters of a circle (centre 41,32, radius 14), open on the right like a corner.
const KERB = 'M50.9 22.1 A14 14 0 1 0 50.9 41.9'
// the white track-limit line that runs just outside the kerb
const EDGE = 'M54.4 18.6 A19 19 0 1 0 54.4 45.4'
// J: down the straight, then hooking left round the corner.
const LINE = 'M22 11 V35 C22 41.5 18 45.5 12.5 45.5 C9.6 45.5 7.6 44 7 41'
</script>

<template>
  <span class="logo" :class="`logo--${size}`">
    <svg class="logo__mark" viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient :id="`${uid}-tile`" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#1d2252" />
          <stop offset="100%" stop-color="#0b0e2a" />
        </linearGradient>
        <linearGradient :id="`${uid}-line`" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#7cf3ff" />
          <stop offset="100%" stop-color="#3b82f6" />
        </linearGradient>
        <filter :id="`${uid}-glow`" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2.2" />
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

      <!-- C: the racing kerb (white base with short red blocks on top) and the track-limit line -->
      <path :d="EDGE" fill="none" stroke="#f4f5ff" stroke-width="1.1" opacity="0.55" />
      <path :d="KERB" fill="none" stroke="#f4f5ff" stroke-width="7.5" />
      <path
        :d="KERB"
        fill="none"
        stroke="#e11d48"
        stroke-width="7.5"
        stroke-dasharray="4.12 4.12"
      />

      <!-- J: the racing line, with a dark outline so it sits clearly in front of the kerb -->
      <path
        :d="LINE"
        fill="none"
        :stroke="`url(#${uid}-tile)`"
        stroke-width="11"
        stroke-linecap="round"
      />
      <path
        :d="LINE"
        fill="none"
        :stroke="`url(#${uid}-line)`"
        stroke-width="6"
        stroke-linecap="round"
        opacity="0.7"
        :filter="`url(#${uid}-glow)`"
      />
      <path
        :d="LINE"
        fill="none"
        :stroke="`url(#${uid}-line)`"
        stroke-width="6"
        stroke-linecap="round"
      />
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
