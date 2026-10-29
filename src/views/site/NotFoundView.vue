<script setup>
import { Car, Home, Wrench } from 'lucide-vue-next'
import BaseButton from '@/components/common/BaseButton.vue'
import LegendCar from '@/components/art/LegendCar.vue'

// Shown for any address that does not exist on the site.
</script>

<template>
  <section class="not-found">
    <p class="not-found__code" aria-hidden="true">404</p>
    <LegendCar model="rx7" class="not-found__car" />
    <h1>Wrong turn on the touge</h1>
    <p class="page-subtitle">
      This page does not exist, or it was moved. Let's get you back on the road.
    </p>
    <div class="not-found__actions">
      <BaseButton :to="{ name: 'home' }"><Home :size="16" /> Back to home</BaseButton>
      <BaseButton :to="{ name: 'workshops' }" variant="ghost"
        ><Wrench :size="16" /> Workshops</BaseButton
      >
      <BaseButton :to="{ name: 'car-listings' }" variant="ghost"
        ><Car :size="16" /> Cars for sale</BaseButton
      >
    </div>
  </section>
</template>

<style scoped>
.not-found {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: var(--space-6) 0 var(--space-8);
  animation: fade-up 0.45s ease-out backwards;
}

.not-found__code {
  margin: 0;
  font-family: var(--font-heading);
  font-size: clamp(96px, 18vw, 170px);
  font-weight: 800;
  line-height: 0.9;
  letter-spacing: -0.04em;
  background: var(--gradient-hero);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}

.not-found .not-found__car {
  width: min(320px, 70vw);
  margin: -26px 0 var(--space-4);
}

.not-found .page-subtitle {
  max-width: 440px;
}

.not-found__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--space-2);
}
</style>
