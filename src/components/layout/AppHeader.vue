<script setup>
import { computed } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import BaseButton from '@/components/common/BaseButton.vue'
import { useAuth } from '@/composables/useAuth'
import { signOut } from '@/services/authService'

const router = useRouter()
const { isLoggedIn, isWorkshop, displayName } = useAuth()

// The menu changes with who is logged in.
const menuItems = computed(() => {
  const items = [
    { label: 'Workshops', to: '/workshops' },
    { label: 'Half-Cut & Parts', to: '/parts' },
    { label: 'Cars for Sale', to: '/cars' },
  ]
  if (isLoggedIn.value) {
    items.push(
      { label: 'My Garage', to: '/garage' },
      { label: 'My Bookings', to: '/bookings' },
      { label: 'My Listings', to: '/listings/mine' },
    )
  }
  if (isWorkshop.value) {
    items.push({ label: 'Workshop Dashboard', to: '/workshop/bookings' })
  }
  return items
})

async function handleLogOut() {
  await signOut()
  router.push('/')
}
</script>

<template>
  <header class="app-header">
    <RouterLink to="/" class="app-header__logo">JDM<span>Cornerz</span> 🇲🇾</RouterLink>
    <nav class="app-header__menu">
      <RouterLink v-for="item in menuItems" :key="item.to" :to="item.to">
        {{ item.label }}
      </RouterLink>
    </nav>
    <div class="app-header__account">
      <template v-if="isLoggedIn">
        <span class="app-header__name">{{ displayName }}</span>
        <BaseButton variant="ghost" @click="handleLogOut">Log out</BaseButton>
      </template>
      <template v-else>
        <RouterLink to="/login">Log in</RouterLink>
        <RouterLink to="/signup" class="app-header__signup">Sign up</RouterLink>
      </template>
    </div>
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

.app-header__account {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  font-size: 14px;
}

.app-header__account :deep(.base-button) {
  margin: 0;
}

.app-header__name {
  color: var(--color-text-muted);
  max-width: 160px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.app-header__signup {
  background: var(--color-accent);
  color: #fff;
  padding: 6px 12px;
  border-radius: var(--radius-md);
  text-decoration: none;
}
</style>
