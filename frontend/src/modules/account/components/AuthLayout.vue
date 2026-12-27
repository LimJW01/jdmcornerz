<script setup>
import AppLogo from '@/shared/art/AppLogo.vue'
import LegendCar from '@/shared/art/LegendCar.vue'
import { t, translatable } from '@/shared/composables/useLanguage'

// The shared frame for the Log in and Sign up pages: a car in a dark studio on the left (hidden on
// phones) and the form on the right.
defineProps({
  title: { type: String, required: true },
})

const PERKS = [
  translatable('Trusted workshops with verified reviews'),
  translatable('Book a service slot online'),
  translatable('Buy, sell and find rare JDM parts'),
  translatable('Join meets and keep your garage on track'),
]
</script>

<template>
  <section class="auth">
    <aside class="auth__brand car-studio" data-theme="dark" aria-hidden="true">
      <AppLogo />
      <LegendCar model="gtr" class="auth__car" />
      <div>
        <p class="auth__tagline">{{ t("Malaysia's home for JDM owners.") }}</p>
        <ul class="auth__perks">
          <li v-for="perk in PERKS" :key="perk">{{ t(perk) }}</li>
        </ul>
      </div>
    </aside>

    <div class="auth__form">
      <h1>{{ title }}</h1>
      <p class="auth__switch"><slot name="switch" /></p>
      <slot />
    </div>
  </section>
</template>

<style scoped>
.auth {
  display: grid;
  grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr);
  gap: clamp(var(--space-6), 6vw, 96px);
  animation: fade-up 0.45s ease-out backwards;
}

.auth__brand {
  display: grid;
  grid-template-rows: auto 1fr auto;
  gap: var(--space-6);
  min-height: min(680px, calc(100vh - 160px));
  padding: clamp(24px, 3vw, 44px);
}

.auth__car {
  align-self: center;
  width: 100%;
}

.auth__tagline {
  margin: 0 0 var(--space-3);
  font-size: 24px;
  font-weight: 500;
  letter-spacing: -0.02em;
}

.auth__perks {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 6px var(--space-6);
  margin: 0;
  padding: 0;
  list-style: none;
  color: var(--color-text-muted);
}

.auth__form {
  align-self: center;
  width: 100%;
  max-width: 420px;
  padding-block: var(--space-6);
}

.auth__form h1 {
  margin: 0 0 var(--space-2);
}

.auth__switch {
  margin: 0 0 var(--space-6);
  color: var(--color-text-muted);
}

.auth__switch :deep(a) {
  color: var(--color-text);
  text-underline-offset: 3px;
}

@media (max-width: 860px) {
  .auth {
    grid-template-columns: minmax(0, 1fr);
  }

  .auth__brand {
    display: none;
  }

  .auth__form {
    max-width: 480px;
    margin-inline: auto;
  }
}
</style>
