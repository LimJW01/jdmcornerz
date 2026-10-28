<script setup>
import { computed, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { Gauge } from 'lucide-vue-next'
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
    <RouterLink to="/" class="app-header__logo">
      <span class="app-header__mark"><Gauge :size="20" /></span>
      <span>JDM<em>Cornerz</em></span>
    </RouterLink>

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
  /* "Glass": see-through with the page blurred behind it */
  background: var(--header-bg);
  -webkit-backdrop-filter: blur(14px) saturate(1.4);
  backdrop-filter: blur(14px) saturate(1.4);
  border-bottom: 1px solid var(--color-border);
  display: flex;
  align-items: center;
  gap: var(--space-4);
}

/* A thin glowing colour line along the bottom edge of the header */
.app-header::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: -1px;
  height: 2px;
  background: linear-gradient(
    90deg,
    transparent,
    var(--color-accent),
    var(--color-purple),
    var(--color-blue),
    transparent
  );
  opacity: 0.7;
}

.app-header__logo {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-family: var(--font-heading);
  font-weight: 800;
  font-size: 19px;
  letter-spacing: -0.02em;
  text-decoration: none;
}

.app-header__logo em {
  font-style: normal;
  color: var(--color-accent);
}

.app-header__mark {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: 10px;
  background: var(--gradient-brand);
  color: var(--color-on-accent);
  box-shadow: 0 4px 12px color-mix(in srgb, var(--color-accent) 40%, transparent);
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
  background: var(--gradient-brand);
  color: var(--color-on-accent);
  box-shadow: 0 3px 12px color-mix(in srgb, var(--color-accent) 35%, transparent);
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
  background: var(--gradient-brand);
  color: var(--color-on-accent);
  padding: 8px 14px;
  border-radius: var(--radius-md);
  font-weight: 600;
  text-decoration: none;
}

.app-header__signup:hover {
  box-shadow: var(--shadow-glow);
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
