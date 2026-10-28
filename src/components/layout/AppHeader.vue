<script setup>
import { computed, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import BaseButton from '@/components/common/BaseButton.vue'
import ThemeToggle from '@/components/layout/ThemeToggle.vue'
import { useAuth } from '@/composables/useAuth'
import { signOut } from '@/services/authService'

const route = useRoute()
const router = useRouter()
const { isLoggedIn, isWorkshop, displayName } = useAuth()

// On phones the menu is hidden behind a button. This remembers whether it is open.
const menuOpen = ref(false)

// Close the menu after choosing a page.
watch(
  () => route.fullPath,
  () => {
    menuOpen.value = false
  },
)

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

    <ThemeToggle class="app-header__theme" />

    <button
      type="button"
      class="app-header__toggle"
      :aria-expanded="menuOpen"
      aria-controls="app-header-panel"
      @click="menuOpen = !menuOpen"
    >
      {{ menuOpen ? '✕ Close' : '☰ Menu' }}
    </button>

    <div
      id="app-header-panel"
      class="app-header__panel"
      :class="{ 'app-header__panel--open': menuOpen }"
    >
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
          <RouterLink to="/login" class="app-header__login">Log in</RouterLink>
          <RouterLink to="/signup" class="app-header__signup">Sign up</RouterLink>
        </template>
      </div>
    </div>
  </header>
</template>

<style scoped>
.app-header {
  position: sticky; /* stays at the top while scrolling */
  top: 0;
  z-index: 10;
  padding: 12px var(--space-4);
  background: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
  box-shadow: 0 2px 10px rgba(22, 27, 51, 0.05);
  display: flex;
  align-items: center;
  gap: var(--space-4);
}

.app-header__logo {
  font-weight: 800;
  font-size: 20px;
  text-decoration: none;
}

.app-header__logo span {
  color: var(--color-accent);
}

/* The menu button only appears on small screens (see the media query below). */
.app-header__toggle {
  display: none;
  padding: 8px 14px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-pill);
  color: var(--color-text);
  font-size: 14px;
  cursor: pointer;
}

/* Wide screens, left to right: logo, menu (centred), account buttons, then the theme switch. */
.app-header__panel {
  display: flex;
  flex: 1;
  align-items: center;
  gap: var(--space-4);
  order: 1;
}

.app-header__theme {
  order: 2;
}

.app-header__menu {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  margin: 0 auto;
}

.app-header__menu a {
  border: 1px solid transparent;
  color: var(--color-text-muted);
  padding: var(--space-2) 14px;
  border-radius: var(--radius-pill);
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
  transition:
    background-color 0.15s,
    color 0.15s;
}

.app-header__menu a:hover {
  background: var(--color-surface-alt);
  color: var(--color-text);
}

/* Vue Router adds this class to the link of the page you are on. */
.app-header__menu a.router-link-active {
  background: var(--color-accent);
  color: var(--color-on-accent);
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

.app-header__login {
  font-weight: 600;
  text-decoration: none;
}

.app-header__signup {
  background: var(--color-accent);
  color: var(--color-on-accent);
  padding: 8px 14px;
  border-radius: var(--radius-md);
  font-weight: 600;
  text-decoration: none;
}

.app-header__signup:hover {
  background: var(--color-accent-hover);
}

/* Small screens: the menu hides behind the button and opens as a list under the logo. */
@media (max-width: 900px) {
  .app-header {
    flex-wrap: wrap;
  }

  .app-header__theme {
    order: 0;
    margin-left: auto;
  }

  .app-header__toggle {
    display: block;
  }

  .app-header__panel {
    display: none;
    flex-basis: 100%;
    flex-direction: column;
    align-items: stretch;
    order: 3;
  }

  .app-header__panel--open {
    display: flex;
  }

  .app-header__menu {
    flex-direction: column;
    margin: 0;
  }

  .app-header__menu a {
    padding: 10px 14px;
  }

  .app-header__account {
    justify-content: space-between;
    border-top: 1px solid var(--color-border);
    padding-top: var(--space-3);
  }
}
</style>
