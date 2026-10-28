<script setup>
import { useId } from 'vue'

// The JDM Cornerz logo: a sports-coupe silhouette (long hood, fastback, big GT wing) on a
// racing-slanted badge, with a rising-sun disc behind it (a nod to Japan) and speed lines.
// It is drawn with SVG shapes, so it is sharp at any size.
//   size="md" for the header, size="lg" for bigger spots.
defineProps({
  size: { type: String, default: 'md', validator: (v) => ['md', 'lg'].includes(v) },
  tagline: { type: Boolean, default: true },
})

// Each logo on the page needs its own gradient names, or several logos would clash.
const uid = useId()
</script>

<template>
  <span class="logo" :class="`logo--${size}`">
    <svg class="logo__mark" viewBox="0 0 92 48" aria-hidden="true">
      <defs>
        <linearGradient :id="`${uid}-badge`" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#e11d48" />
          <stop offset="55%" stop-color="#c2255c" />
          <stop offset="100%" stop-color="#6d28d9" />
        </linearGradient>
        <linearGradient :id="`${uid}-sun`" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#ffd98a" />
          <stop offset="100%" stop-color="#ff7a45" />
        </linearGradient>
        <linearGradient :id="`${uid}-body`" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#ffffff" />
          <stop offset="100%" stop-color="#e6d9ff" />
        </linearGradient>
        <!-- cuts the wheel arches out of the car body -->
        <mask :id="`${uid}-arches`">
          <rect width="120" height="48" fill="#fff" />
          <circle cx="28" cy="37" r="10.6" fill="#000" />
          <circle cx="94" cy="37" r="10.6" fill="#000" />
        </mask>
      </defs>

      <!-- slanted badge -->
      <rect
        x="3"
        y="3"
        width="76"
        height="42"
        rx="12"
        transform="translate(9 0) skewX(-12)"
        :fill="`url(#${uid}-badge)`"
      />
      <rect
        x="3"
        y="3"
        width="76"
        height="42"
        rx="12"
        transform="translate(9 0) skewX(-12)"
        fill="none"
        stroke="rgba(255,255,255,0.45)"
        stroke-width="1"
      />

      <!-- rising-sun disc behind the car -->
      <circle cx="57" cy="21" r="16.5" :fill="`url(#${uid}-sun)`" opacity="0.95" />

      <!-- speed lines -->
      <g stroke="#fff" stroke-linecap="round" opacity="0.85">
        <line x1="4" y1="19" x2="16" y2="19" stroke-width="1.8" />
        <line x1="7" y1="24" x2="18" y2="24" stroke-width="1.8" />
        <line x1="3" y1="29" x2="13" y2="29" stroke-width="1.8" />
      </g>

      <!-- the car, drawn in a 120 x 48 box and scaled down into the badge -->
      <g transform="translate(14 8) scale(0.6)">
        <g :mask="`url(#${uid}-arches)`">
          <!-- body: low nose, long hood, set-back cabin, fastback tail -->
          <path
            d="M6 37 L6 31 C6 29 7 28 9 27.5 C30 22 40 12 56 11 C68 11 78 17 88 23 L106 27.5 C112 28.8 115 31 115 34 L115 37 Z"
            :fill="`url(#${uid}-body)`"
          />
        </g>
        <!-- big GT wing on the tail -->
        <path d="M2 19 H24 V22 H2 Z" fill="#fff" />
        <path d="M8 22 V29 M18 22 V26.5" stroke="#fff" stroke-width="2" stroke-linecap="round" />
        <!-- windows -->
        <path d="M32 24 C39 17.5 46 13.8 56 13 L56 23.6 Z" fill="#4c1d95" opacity="0.75" />
        <path d="M60 13 C69 13.3 76 17.4 83 23.2 L60 23.6 Z" fill="#4c1d95" opacity="0.75" />
        <!-- racing stripe, headlight and tail light -->
        <path
          d="M34 31 H90"
          stroke="#e11d48"
          stroke-width="2.2"
          stroke-linecap="round"
          opacity="0.9"
        />
        <path d="M105 28.2 L115 32.5 L105 32 Z" fill="#fff6c2" />
        <path d="M6 30 H10 V33.5 H6 Z" fill="#ff3b52" />
        <!-- wheels -->
        <g>
          <circle cx="28" cy="37" r="7.8" fill="#1b1340" stroke="#fff" stroke-width="2.4" />
          <circle cx="28" cy="37" r="2.7" fill="#fff" />
          <circle cx="94" cy="37" r="7.8" fill="#1b1340" stroke="#fff" stroke-width="2.4" />
          <circle cx="94" cy="37" r="2.7" fill="#fff" />
        </g>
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
  gap: 10px;
  color: var(--color-text);
}

.logo__mark {
  height: 42px;
  width: auto;
  flex-shrink: 0;
  filter: drop-shadow(0 4px 8px color-mix(in srgb, var(--color-accent) 35%, transparent));
}

.logo__text {
  display: flex;
  flex-direction: column;
  line-height: 1;
}

.logo__name {
  display: inline-flex;
  align-items: baseline;
  gap: 5px;
  font-family: var(--font-heading);
  transform: skewX(-8deg); /* the racing lean */
}

.logo__name b {
  font-size: 21px;
  font-weight: 800;
  letter-spacing: -0.02em;
}

.logo__name i {
  font-style: normal;
  font-size: 15px;
  font-weight: 700;
  letter-spacing: 0.06em;
  background: var(--gradient-brand);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}

.logo__text small {
  margin-top: 5px;
  font-size: 8.5px;
  font-weight: 600;
  letter-spacing: 0.42em;
  color: var(--color-text-muted);
}

.logo--lg .logo__mark {
  height: 56px;
}

.logo--lg .logo__name b {
  font-size: 28px;
}

.logo--lg .logo__name i {
  font-size: 20px;
}

.logo--lg .logo__text small {
  font-size: 10px;
}

/* Phones: the header logo gets a little smaller so the buttons next to it still fit. */
@media (max-width: 480px) {
  .logo--md {
    gap: 7px;
  }

  .logo--md .logo__mark {
    height: 34px;
  }

  .logo--md .logo__name b {
    font-size: 17px;
  }

  .logo--md .logo__name i {
    font-size: 11.5px;
  }

  .logo--md .logo__name {
    gap: 4px;
  }

  .logo--md .logo__text small {
    font-size: 7.5px;
    letter-spacing: 0.34em;
    margin-top: 4px;
  }
}
</style>
