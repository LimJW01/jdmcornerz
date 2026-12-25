<script setup>
import { useRoute } from 'vue-router'
import CarTeaser from '@/shared/art/CarTeaser.vue'
import { LEGEND_CARS } from '@/shared/art/legendCarShapes'
import { sectionCar } from '@/shared/art/sectionCars'

// The opening of a main section: its title on a dark stage from edge to edge, where the section's
// car drives in, with its lights on and long red light trails behind it. It drives off again as the
// page is scrolled. The default slot is for a button.
//   <PageHero title="Cars for sale" subtitle="From private sellers and dealers.">...</PageHero>
defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, required: true },
})

const model = sectionCar(useRoute().path)
const car = LEGEND_CARS[model]
// how far down the drawing (see CarTeaser.vue) the tail lights are, in percent
const tail = ((car.lengthPx * 0.34 - car.tailH + 5) / (car.lengthPx * 0.34 * 1.22)) * 100
</script>

<template>
  <header class="page-hero" data-theme="dark">
    <div class="page-hero__inner">
      <div class="page-hero__words">
        <h1>{{ title }}</h1>
        <p>{{ subtitle }}</p>
        <slot />
      </div>
      <div class="page-hero__drive" :style="{ '--tail': `${tail}%` }" aria-hidden="true">
        <span class="page-hero__code">{{ car.chassis[0] }}</span>
        <div class="page-hero__car">
          <CarTeaser :model="model" />
        </div>
      </div>
    </div>
  </header>
</template>

<style scoped>
.page-hero {
  position: relative;
  margin: var(--space-4) calc(50% - 50vw) var(--space-6);
  overflow: hidden;
  background:
    linear-gradient(#0c0e1000 70%, #0b0c0e),
    radial-gradient(60% 95% at 72% 50%, #4b555d, #0f1113 76%);
  color: var(--color-text);
}

.page-hero__inner {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.35fr);
  align-items: center;
  gap: var(--space-6);
  max-width: var(--page-max-width);
  margin: 0 auto;
  padding: clamp(18px, 2vw, 28px) var(--page-gutter);
}

.page-hero__words {
  position: relative;
  z-index: 1;
}

.page-hero h1 {
  margin: 0 0 var(--space-3);
  font-size: clamp(26px, 3.2vw, 44px);
}

.page-hero p {
  max-width: 40ch;
  margin: 0;
  color: var(--color-text-muted);
  font-size: 17px;
}

.page-hero__words > :slotted(.base-button) {
  margin-top: var(--space-6);
}

.page-hero__drive {
  position: relative;
  padding-top: 5%;
}

/* the chassis code, standing behind the car */
.page-hero__code {
  position: absolute;
  top: -4%;
  right: 0;
  color: transparent;
  font-family: var(--font-display);
  font-size: clamp(56px, 11vw, 168px);
  line-height: 1;
  white-space: nowrap;
  -webkit-text-stroke: 1px rgb(255 255 255 / 0.28);
}

.page-hero__car {
  position: relative;
}

.page-hero__car > :deep(.teaser) {
  position: relative;
  width: 100%;
}

.page-hero__car :deep(.teaser__lights),
.page-hero__car :deep(.teaser__beam) {
  opacity: 1;
}

/* the light trails: two thin red lines from the tail lights, gone before they reach the title */
.page-hero__car::before,
.page-hero__car::after {
  content: '';
  position: absolute;
  top: var(--tail);
  right: 98.5%;
  width: 17vw;
  height: 3px;
  border-radius: 3px;
  background: linear-gradient(90deg, transparent, #ff334766 60%, #ff5a68);
  filter: drop-shadow(0 0 7px #ff3347);
}

.page-hero__car::after {
  height: 1px;
  margin-top: 9px;
  opacity: 0.7;
}

/* ---------- Driving ---------- */
@media (prefers-reduced-motion: no-preference) {
  .page-hero__car > :deep(.teaser),
  .page-hero__car::before,
  .page-hero__car::after {
    animation: hero-arrive 1.7s cubic-bezier(0.12, 0.7, 0.2, 1) backwards;
  }

  .page-hero__car :deep(.teaser__wheel) {
    animation: hero-roll 1.7s cubic-bezier(0.12, 0.7, 0.2, 1) backwards;
  }

  @supports (animation-timeline: scroll()) {
    .page-hero__car {
      animation: hero-leave linear both;
      animation-timeline: scroll(root);
      animation-range: 0 520px;
    }
  }
}

@keyframes hero-arrive {
  from {
    transform: translateX(-110vw);
  }
}

/* flipped drawing, so this rolls forwards */
@keyframes hero-roll {
  from {
    transform: rotate(1440deg);
  }
}

@keyframes hero-leave {
  to {
    transform: translateX(60vw);
  }
}

@media (max-width: 820px) {
  .page-hero__inner {
    grid-template-columns: minmax(0, 1fr);
    gap: var(--space-4);
  }

  .page-hero__car::before,
  .page-hero__car::after {
    width: 100vw;
  }
}
</style>
