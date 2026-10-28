<script setup>
import { RouterLink } from 'vue-router'

const menuItems = [
  { label: 'Workshops', to: '/workshops' },
  { label: 'Half-Cut & Parts', to: '/parts' },
  { label: 'My Garage', to: '/garage' },
]
</script>

<template>
  <header class="app-header">
    <RouterLink to="/" class="app-header__logo">JDM<span>Cornerz</span> 🇲🇾</RouterLink>
    <nav class="app-header__menu">
      <RouterLink v-for="item in menuItems" :key="item.to" :to="item.to">
        {{ item.label }}
      </RouterLink>
    </nav>
  </header>
</template>

<style scoped>
.app-header {
  padding: 14px var(--space-4);
  border-bottom: 1px solid var(--color-border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
}

.app-header__logo {
  font-weight: 800;
  font-size: 20px;
  text-decoration: none;
}

.app-header__logo span {
  color: var(--color-accent);
}

.app-header__menu {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.app-header__menu a {
  border: 1px solid var(--color-border);
  color: var(--color-text-muted);
  padding: var(--space-2) 14px;
  border-radius: var(--radius-pill);
  font-size: 14px;
  text-decoration: none;
}

/* Vue Router adds this class to the link of the page you are on. */
.app-header__menu a.router-link-active {
  background: var(--color-accent);
  border-color: var(--color-accent);
  color: #fff;
}
</style>
