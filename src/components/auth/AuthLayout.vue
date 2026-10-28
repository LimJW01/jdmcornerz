<script setup>
import { BadgeCheck, CalendarCheck, Car } from 'lucide-vue-next'
import AppLogo from '@/components/layout/AppLogo.vue'
import LegendCar from '@/components/layout/LegendCar.vue'

// The shared frame for the Log in and Sign up pages: a brand panel on the left (hidden on phones)
// and the form card on the right.
defineProps({
  title: { type: String, required: true },
})

const PERKS = [
  { icon: BadgeCheck, text: 'Trusted workshops with verified reviews' },
  { icon: CalendarCheck, text: 'Book a service slot online' },
  { icon: Car, text: 'Buy, sell and find rare JDM parts' },
]
</script>

<template>
  <section class="auth">
    <aside class="auth__brand" aria-hidden="true">
      <AppLogo class="auth__logo" />
      <p class="auth__tagline">Malaysia's home for JDM owners.</p>
      <ul class="auth__perks">
        <li v-for="perk in PERKS" :key="perk.text">
          <component :is="perk.icon" :size="18" />
          {{ perk.text }}
        </li>
      </ul>
      <LegendCar model="gtr" class="auth__car" />
    </aside>

    <div class="auth__card">
      <h1 class="auth__title">{{ title }}</h1>
      <p class="auth__switch"><slot name="switch" /></p>
      <slot />
    </div>
  </section>
</template>

<style scoped>
.auth {
  display: grid;
  grid-template-columns: 1fr 1fr;
  max-width: 920px;
  margin: var(--space-6) auto var(--space-8);
  border-radius: 22px;
  overflow: hidden;
  border: 1px solid var(--color-border);
  box-shadow: var(--shadow-card-hover);
  background: var(--color-card);
  -webkit-backdrop-filter: blur(10px);
  backdrop-filter: blur(10px);
  animation: fade-up 0.45s ease-out backwards;
}

.auth__brand {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding: 36px 32px 28px;
  color: #fff;
  background: var(--gradient-hero);
  overflow: hidden;
}

/* faint speed lines across the brand panel */
.auth__brand::before {
  content: '';
  position: absolute;
  inset: 0;
  background: repeating-linear-gradient(
    -12deg,
    transparent 0 26px,
    rgba(255, 255, 255, 0.06) 26px 27px
  );
  pointer-events: none;
}

.auth__logo {
  position: relative;
  color: #fff;
}

/* the red "CORNERZ" would disappear on the red panel, so it turns warm white here */
.auth__logo :deep(.logo__name i) {
  background: none;
  -webkit-text-fill-color: #ffd9b0;
}

.auth__tagline {
  position: relative;
  margin: 0;
  font-family: var(--font-heading);
  font-size: 24px;
  font-weight: 700;
  line-height: 1.25;
}

.auth__perks {
  position: relative;
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 10px;
  font-size: 14px;
  opacity: 0.95;
}

.auth__perks li {
  display: flex;
  align-items: center;
  gap: 10px;
}

.auth__brand .auth__car {
  position: relative;
  margin-top: auto;
  width: 100%;
  --scene-car-edge: rgba(255, 255, 255, 0.6);
  --scene-beam: 0.4;
  filter: drop-shadow(0 10px 18px rgba(0, 0, 0, 0.3));
}

.auth__card {
  padding: 40px 36px;
}

.auth__title {
  margin: 0 0 4px;
  font-size: 28px;
}

.auth__switch {
  margin: 0 0 var(--space-6);
  color: var(--color-text-muted);
  font-size: 14px;
}

.auth__switch :deep(a) {
  color: var(--color-accent);
  font-weight: 600;
  text-decoration: none;
}

.auth__switch :deep(a:hover) {
  text-decoration: underline;
}

@media (max-width: 760px) {
  .auth {
    grid-template-columns: 1fr;
    margin-top: var(--space-2);
  }

  .auth__brand {
    display: none;
  }

  .auth__card {
    padding: 28px 22px;
  }
}
</style>
