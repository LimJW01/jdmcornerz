<script setup>
import { useId } from 'vue'

// The JDM Cornerz logo. The idea: the letter J *is* a touge (mountain pass) road.
// A bold J is drawn as a road bending through a corner, with a dashed centre line, and a small
// rising-sun dot sits at its top. It is drawn with SVG shapes, so it is sharp at any size.
//   size="md" for the header, size="lg" for bigger spots.
defineProps({
  size: { type: String, default: 'md', validator: (v) => ['md', 'lg'].includes(v) },
  tagline: { type: Boolean, default: false },
})

// Each logo on the page needs its own gradient names, or several logos would clash.
const uid = useId()

// The road: down the straight, round the corner, and out the hook of the J.
const ROAD = 'M31 9 V26 C31 33.5 26.5 38 19.5 38 C14.5 38 11.5 35 10.5 31'
</script>

<template>
  <span class="logo" :class="`logo--${size}`">
    <svg class="logo__mark" viewBox="0 0 48 48" aria-hidden="true">
      <defs>
        <linearGradient :id="`${uid}-road`" x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stop-color="#ff5d73" />
          <stop offset="60%" stop-color="#ff8a4c" />
          <stop offset="100%" stop-color="#ffb347" />
        </linearGradient>
        <linearGradient :id="`${uid}-tile`" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#1c2150" />
          <stop offset="100%" stop-color="#0d1030" />
        </linearGradient>
      </defs>

      <!-- dark rounded tile -->
      <rect width="48" height="48" rx="13" :fill="`url(#${uid}-tile)`" />
      <rect
        x="0.5"
        y="0.5"
        width="47"
        height="47"
        rx="12.5"
        fill="none"
        stroke="rgba(255,255,255,0.16)"
      />

      <!-- the J-shaped road with a glow -->
      <path
        :d="ROAD"
        fill="none"
        :stroke="`url(#${uid}-road)`"
        stroke-width="8.5"
        stroke-linecap="round"
        opacity="0.28"
        filter="blur(2.5px)"
      />
      <path
        :d="ROAD"
        fill="none"
        :stroke="`url(#${uid}-road)`"
        stroke-width="8"
        stroke-linecap="round"
      />
      <!-- dashed centre line -->
      <path :d="ROAD" fill="none" stroke="#12163a" stroke-width="1.5" stroke-dasharray="2.4 3.4" />

      <!-- rising-sun dot -->
      <circle cx="14.5" cy="14.5" r="3.3" fill="#ffd27a" />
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
  height: 40px;
  width: 40px;
  flex-shrink: 0;
  border-radius: 12px;
  box-shadow: 0 6px 16px color-mix(in srgb, var(--color-accent) 30%, transparent);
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
  height: 54px;
  width: 54px;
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
