<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useAuth } from '@/modules/account/composables/useAuth'
import AppLogo from '@/shared/art/AppLogo.vue'

// The footer at the bottom of every page: logo, link columns and copyright.

const year = new Date().getFullYear()

const { isLoggedIn } = useAuth()

const columns = computed(() => [
  {
    title: 'Explore',
    links: [
      { label: 'Trusted workshops', to: { name: 'workshops' } },
      { label: 'Half-cut & parts', to: { name: 'part-listings' } },
      { label: 'Cars for sale', to: { name: 'car-listings' } },
      { label: 'Car rentals', to: { name: 'rental-cars' } },
      { label: 'Car services', to: { name: 'car-services' } },
      { label: 'Car meets & events', to: { name: 'car-meets' } },
    ],
  },
  {
    title: 'Your account',
    links: [
      { label: 'My garage', to: { name: 'garage' } },
      { label: 'My bookings', to: { name: 'my-bookings' } },
      { label: 'My car listings', to: { name: 'my-car-listings' } },
      { label: 'My part listings', to: { name: 'my-part-listings' } },
      { label: 'My rentals', to: { name: 'my-rentals' } },
      { label: 'Saved', to: { name: 'saved-items' } },
      { label: 'Account settings', to: { name: 'account-settings' } },
    ],
  },
  {
    title: 'JDM Cornerz',
    links: [
      { label: 'About us', to: { name: 'about' } },
      { label: 'Register your business', to: { name: 'business-application' } },
      ...(isLoggedIn.value
        ? []
        : [
            { label: 'Log in', to: { name: 'login' } },
            { label: 'Create account', to: { name: 'signup' } },
          ]),
    ],
  },
])
</script>

<template>
  <footer class="app-footer">
    <div class="app-footer__inner">
      <div class="app-footer__brand">
        <RouterLink :to="{ name: 'home' }" class="app-footer__logo" aria-label="JDM Cornerz, home">
          <AppLogo size="lg" tagline />
        </RouterLink>
        <p>
          Trusted workshops, hard-to-find parts, JDM cars to buy or rent, and car services, all in
          one place for car lovers in Malaysia.
        </p>
      </div>

      <nav
        v-for="column in columns"
        :key="column.title"
        class="app-footer__column"
        :aria-label="column.title"
      >
        <h2>{{ column.title }}</h2>
        <RouterLink v-for="link in column.links" :key="link.label" :to="link.to">
          {{ link.label }}
        </RouterLink>
      </nav>
    </div>

    <div class="app-footer__bottom">
      © {{ year }} JDM Cornerz. Made for JDM lovers in Malaysia.
      <RouterLink :to="{ name: 'privacy' }">Privacy Policy</RouterLink>
      <RouterLink :to="{ name: 'terms' }">Terms of Use</RouterLink>
    </div>
  </footer>
</template>

<style scoped>
.app-footer {
  position: relative;
  margin-top: var(--space-8);
  /* A clear strip at the very bottom: the touge road and the Four Kings drive past here. */
  padding-bottom: 104px;
  border-top: 1px solid transparent;
  border-image: linear-gradient(
      90deg,
      transparent,
      var(--color-accent),
      var(--color-purple),
      transparent
    )
    1;
}

/* The footer's glass panel fades away towards the bottom so the scene shows through. */
.app-footer::before {
  content: '';
  position: absolute;
  inset: 0;
  background: var(--header-bg);
  -webkit-backdrop-filter: blur(12px);
  backdrop-filter: blur(12px);
  -webkit-mask-image: linear-gradient(to bottom, #000 calc(100% - 150px), transparent 100%);
  mask-image: linear-gradient(to bottom, #000 calc(100% - 150px), transparent 100%);
  pointer-events: none;
}

.app-footer > * {
  position: relative;
}

.app-footer__inner {
  max-width: var(--page-max-width);
  margin: 0 auto;
  padding: var(--space-8) var(--space-4) var(--space-6);
  display: grid;
  grid-template-columns: 1.6fr repeat(3, 1fr);
  gap: var(--space-6);
}

.app-footer__logo {
  display: inline-block;
  text-decoration: none;
}

.app-footer__brand p {
  margin: var(--space-3) 0 0;
  max-width: 320px;
  color: var(--color-text-muted);
  font-size: 14px;
}

.app-footer__column {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.app-footer__column h2 {
  margin: 0 0 var(--space-1);
  font-size: 13px;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.app-footer__column a {
  color: var(--color-text-muted);
  font-size: 14px;
  text-decoration: none;
  width: fit-content;
}

.app-footer__column a:hover {
  color: var(--color-accent);
}

.app-footer__bottom {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--space-2) var(--space-4);
  border-top: 1px solid var(--color-border);
  padding: var(--space-4);
  font-size: 13px;
  color: var(--color-text-muted);
}

.app-footer__bottom a {
  color: inherit;
}

.app-footer__bottom a:hover {
  color: var(--color-accent);
}

@media (max-width: 760px) {
  .app-footer__inner {
    grid-template-columns: 1fr 1fr;
  }

  .app-footer__brand {
    grid-column: 1 / -1;
  }
}
</style>
