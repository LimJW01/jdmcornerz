<script setup>
import LegendCar from '@/shared/art/LegendCar.vue'
import BaseButton from '@/shared/components/BaseButton.vue'
import { t } from '@/shared/composables/useLanguage'

// Shown for any address that does not exist on the site.
</script>

<template>
  <section>
    <div class="not-found__studio car-studio" data-theme="dark" aria-hidden="true">
      <span>404</span>
      <LegendCar model="rx7" />
    </div>
    <h1>{{ t('Wrong turn on the touge') }}</h1>
    <p class="page-subtitle">
      {{ t("This page does not exist, or it was moved. Let's get you back on the road.") }}
    </p>
    <div class="button-row">
      <BaseButton :to="{ name: 'home' }">{{ t('Back to home') }}</BaseButton>
      <BaseButton :to="{ name: 'workshops' }" variant="ghost">{{ t('Workshops') }}</BaseButton>
      <BaseButton :to="{ name: 'car-listings' }" variant="ghost">{{
        t('Cars for sale')
      }}</BaseButton>
    </div>
  </section>
</template>

<style scoped>
/* the number stands behind the car, like a sign at the side of a dark road */
.not-found__studio {
  display: grid;
  place-items: center;
  margin-bottom: var(--space-6);
  padding: clamp(24px, 5vw, 64px) 16px;
}

.not-found__studio > * {
  grid-area: 1 / 1;
}

.not-found__studio span {
  align-self: start;
  color: rgb(255 255 255 / 0.13);
  font-family: var(--font-display);
  font-size: clamp(84px, 24vw, 330px);
  letter-spacing: -0.05em;
  line-height: 1;
}

.not-found__studio .legend-car {
  width: min(560px, 86%);
  margin-top: clamp(40px, 11vw, 150px);
}
</style>
