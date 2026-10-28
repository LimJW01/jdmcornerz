<script setup>
import { RouterLink } from 'vue-router'
import { Gauge } from 'lucide-vue-next'

const year = new Date().getFullYear()

const columns = [
  {
    title: 'Explore',
    links: [
      { label: 'Trusted workshops', to: '/workshops' },
      { label: 'Half-cut & parts', to: '/parts' },
      { label: 'Cars for sale', to: '/cars' },
    ],
  },
  {
    title: 'Your account',
    links: [
      { label: 'My garage', to: '/garage' },
      { label: 'My bookings', to: '/bookings' },
      { label: 'My listings', to: '/listings/mine' },
    ],
  },
  {
    title: 'JDM Cornerz',
    links: [
      { label: 'About us', to: '/about' },
      { label: 'Log in', to: '/login' },
      { label: 'Create account', to: '/signup' },
    ],
  },
]
</script>

<template>
  <footer class="app-footer">
    <div class="app-footer__inner">
      <div class="app-footer__brand">
        <RouterLink to="/" class="app-footer__logo">
          <span class="app-footer__mark"><Gauge :size="18" /></span>
          JDM<span>Cornerz</span>
        </RouterLink>
        <p>
          Trusted workshops, hard-to-find parts and JDM cars, all in one place for car lovers in
          Malaysia.
        </p>
      </div>

      <nav v-for="column in columns" :key="column.title" class="app-footer__column">
        <h3>{{ column.title }}</h3>
        <RouterLink v-for="link in column.links" :key="link.to" :to="link.to">
          {{ link.label }}
        </RouterLink>
      </nav>
    </div>

    <div class="app-footer__bottom">
      © {{ year }} JDM Cornerz. Made for JDM lovers in Malaysia. 🇲🇾
    </div>
  </footer>
</template>

<style scoped>
.app-footer {
  margin-top: var(--space-8);
  border-top: 1px solid transparent;
  border-image: linear-gradient(
      90deg,
      transparent,
      var(--color-accent),
      var(--color-purple),
      transparent
    )
    1;
  background: var(--header-bg);
  -webkit-backdrop-filter: blur(12px);
  backdrop-filter: blur(12px);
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
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  font-family: var(--font-heading);
  font-weight: 800;
  font-size: 18px;
  text-decoration: none;
}

.app-footer__logo > span:not(.app-footer__mark) {
  color: var(--color-accent);
}

.app-footer__mark {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border-radius: var(--radius-md);
  background: var(--gradient-brand);
  color: var(--color-on-accent);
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

.app-footer__column h3 {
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
  border-top: 1px solid var(--color-border);
  padding: var(--space-4);
  text-align: center;
  font-size: 13px;
  color: var(--color-text-muted);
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
