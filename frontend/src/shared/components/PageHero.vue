<script setup>
import { useRoute } from 'vue-router'
import LegendCar from '@/shared/art/LegendCar.vue'
import { sectionCar } from '@/shared/art/legendCars'

// The opening of a main section: its title on a dark stage from edge to edge, with a photo of the
// section's car, which rolls in as the page opens. The default slot is for a button.
//   <PageHero title="Cars for sale" subtitle="From private sellers and dealers.">...</PageHero>
defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, required: true },
})

const model = sectionCar(useRoute().path)
</script>

<template>
  <header class="page-hero" data-theme="dark">
    <div class="page-hero__inner">
      <div class="page-hero__words">
        <h1>{{ title }}</h1>
        <p>{{ subtitle }}</p>
        <slot />
      </div>
      <div class="page-hero__stage" aria-hidden="true">
        <LegendCar :model="model" class="page-hero__car" />
      </div>
    </div>
  </header>
</template>

<style scoped>
.page-hero {
  margin: var(--space-4) calc(50% - 50vw) var(--space-6);
  overflow: hidden;
  background:
    linear-gradient(transparent 62%, #08090a),
    radial-gradient(56% 90% at 72% 46%, #525c64, #0f1113 78%);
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

/* the same height for every car, whatever the shape of its photo */
.page-hero__stage {
  height: clamp(190px, 25vw, 350px);
}

.page-hero__car {
  width: 100%;
  height: 100%;
}

@media (prefers-reduced-motion: no-preference) {
  .page-hero__car {
    animation: hero-roll-in 1.1s cubic-bezier(0.16, 0.8, 0.24, 1) backwards;
  }
}

@keyframes hero-roll-in {
  from {
    opacity: 0;
    transform: translateX(16%) scale(0.96);
  }
}

@media (max-width: 820px) {
  .page-hero__inner {
    grid-template-columns: minmax(0, 1fr);
    gap: var(--space-4);
  }
}
</style>
