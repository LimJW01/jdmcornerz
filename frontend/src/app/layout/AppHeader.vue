<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import {
  CalendarCheck,
  CalendarDays,
  CarFront,
  ClipboardCheck,
  ClipboardList,
  Cog,
  Heart,
  KeyRound,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Settings,
  ShieldCheck,
  Store,
  UserPlus,
  Warehouse,
  Wrench,
  X,
} from 'lucide-vue-next'
import AppLogo from '@/shared/art/AppLogo.vue'
import AppointmentsShortcut from '@/modules/notifications/components/AppointmentsShortcut.vue'
import NotificationBell from '@/modules/notifications/components/NotificationBell.vue'
import ThemeToggle from '@/app/layout/ThemeToggle.vue'
import UserMenu from '@/app/layout/UserMenu.vue'
import { useAuth } from '@/modules/account/composables/useAuth'
import { showToast } from '@/shared/composables/useToast'
import { signOut } from '@backend/account/authService'
import { reportError } from '@backend/shared/errorReportService'

const route = useRoute()
const router = useRouter()
const { user, isLoggedIn, role, isAdmin, displayName } = useAuth()
const accountName = computed(() => displayName.value || user.value?.email || '')

// On phones the links are hidden behind a button. This remembers whether they are showing.
const menuOpen = ref(false)

// Gets a stronger shadow once the page has been scrolled a little.
const scrolled = ref(false)

function handleScroll() {
  scrolled.value = window.scrollY > 8
}

onMounted(() => {
  handleScroll()
  window.addEventListener('scroll', handleScroll, { passive: true })
})

onBeforeUnmount(() => window.removeEventListener('scroll', handleScroll))

// Close the phone menu after choosing a page.
watch(
  () => route.fullPath,
  () => {
    menuOpen.value = false
  },
)

// Links everyone sees in the middle of the bar.
const mainLinks = [
  { label: 'Workshops', to: { name: 'workshops' }, icon: Wrench },
  { label: 'Parts', to: { name: 'part-listings' }, icon: Cog },
  { label: 'Cars', to: { name: 'car-listings' }, icon: CarFront },
  { label: 'Rentals', to: { name: 'rental-cars' }, icon: KeyRound },
  { label: 'Services', to: { name: 'car-services' }, icon: ClipboardCheck },
  { label: 'Meets', to: { name: 'car-meets' }, icon: CalendarDays },
]

// Links inside the avatar menu (only for logged-in people).
const accountLinks = computed(() => {
  const links = [
    { label: 'My Garage', to: { name: 'garage' }, icon: Warehouse },
    { label: 'My Bookings', to: { name: 'my-bookings' }, icon: CalendarCheck },
    { label: 'My Car Listings', to: { name: 'my-car-listings' }, icon: ClipboardList },
    { label: 'My Part Listings', to: { name: 'my-part-listings' }, icon: Cog },
    { label: 'My Rentals', to: { name: 'my-rentals' }, icon: KeyRound },
    { label: 'Saved', to: { name: 'saved-items' }, icon: Heart },
  ]
  if (role.value === 'workshop') {
    links.push({
      label: 'Workshop Dashboard',
      to: { name: 'workshop-dashboard' },
      icon: LayoutDashboard,
    })
  }
  if (role.value === 'service') {
    links.push({
      label: 'Service Dashboard',
      to: { name: 'service-dashboard' },
      icon: LayoutDashboard,
    })
  }
  if (role.value === 'owner') {
    links.push({ label: 'Register My Business', to: { name: 'business-application' }, icon: Store })
  }
  if (isAdmin.value) {
    links.push({ label: 'Admin', to: { name: 'admin' }, icon: ShieldCheck })
  }
  links.push({ label: 'Account Settings', to: { name: 'account-settings' }, icon: Settings })
  return links
})

async function handleLogOut() {
  try {
    await signOut()
  } catch (err) {
    // Even if the server cannot be reached, the visitor is logged out on this device.
    reportError(err, 'AppHeader: handleLogOut')
  }
  menuOpen.value = false
  showToast('You are logged out')
  router.push({ name: 'home' })
}
</script>

<template>
  <header
    class="app-header"
    :class="{ 'app-header--scrolled': scrolled }"
    @keydown.esc="menuOpen = false"
  >
    <div class="app-header__bar">
      <RouterLink
        :to="{ name: 'home' }"
        class="app-header__logo"
        :class="{ 'app-header__logo--compact': isLoggedIn }"
        aria-label="JDM Cornerz, home"
      >
        <AppLogo />
      </RouterLink>

      <nav class="app-header__nav" aria-label="Main">
        <RouterLink v-for="link in mainLinks" :key="link.label" :to="link.to">
          {{ link.label }}
        </RouterLink>
      </nav>

      <div class="app-header__actions">
        <ThemeToggle />

        <template v-if="isLoggedIn">
          <AppointmentsShortcut />
          <NotificationBell />
        </template>

        <UserMenu
          v-if="isLoggedIn"
          class="app-header__user"
          :name="accountName"
          :links="accountLinks"
          @logout="handleLogOut"
        />
        <template v-else>
          <RouterLink :to="{ name: 'login' }" class="app-header__login">Log in</RouterLink>
          <RouterLink :to="{ name: 'signup' }" class="app-header__signup">Sign up</RouterLink>
        </template>

        <button
          type="button"
          class="app-header__burger"
          :aria-expanded="menuOpen"
          aria-controls="app-header-panel"
          :aria-label="menuOpen ? 'Close menu' : 'Open menu'"
          @click="menuOpen = !menuOpen"
        >
          <component :is="menuOpen ? X : Menu" :size="20" />
        </button>
      </div>
    </div>

    <!-- Phone menu: every link in one list -->
    <div v-if="menuOpen" id="app-header-panel" class="app-header__panel">
      <RouterLink v-for="link in mainLinks" :key="link.label" :to="link.to" class="app-header__row">
        <component :is="link.icon" :size="19" /> {{ link.label }}
      </RouterLink>

      <template v-if="isLoggedIn">
        <p class="app-header__section">{{ accountName }}</p>
        <RouterLink
          v-for="link in accountLinks"
          :key="link.label"
          :to="link.to"
          class="app-header__row"
        >
          <component :is="link.icon" :size="19" /> {{ link.label }}
        </RouterLink>
        <button type="button" class="app-header__row" @click="handleLogOut">
          <LogOut :size="19" /> Log out
        </button>
      </template>
      <template v-else>
        <RouterLink :to="{ name: 'login' }" class="app-header__row"
          ><LogIn :size="19" /> Log in</RouterLink
        >
        <RouterLink :to="{ name: 'signup' }" class="app-header__row app-header__row--cta">
          <UserPlus :size="19" /> Create free account
        </RouterLink>
      </template>
    </div>
  </header>
</template>

<style scoped>
/* The header is a floating, rounded glass bar that stays at the top while you scroll. */
.app-header {
  position: sticky;
  top: 0;
  z-index: 20;
  padding: 10px var(--space-4) 0;
  pointer-events: none; /* the empty space around the bar does not block clicks */
}

.app-header__bar,
.app-header__panel {
  pointer-events: auto;
  max-width: var(--page-max-width);
  margin: 0 auto;
}

.app-header__bar {
  position: relative;
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: 8px 12px 8px 16px;
  border-radius: 22px;
  background: var(--header-bg);
  -webkit-backdrop-filter: blur(16px) saturate(1.5);
  backdrop-filter: blur(16px) saturate(1.5);
  box-shadow: var(--shadow-card);
  transition:
    box-shadow 0.25s,
    padding 0.25s;
}

.app-header--scrolled .app-header__bar {
  box-shadow:
    0 10px 34px rgba(22, 27, 51, 0.16),
    0 2px 6px rgba(22, 27, 51, 0.08);
}

/* A thin gradient edge whose colours slowly flow around the bar */
.app-header__bar::before {
  content: '';
  position: absolute;
  inset: 0;
  padding: 1.5px;
  border-radius: inherit;
  background: linear-gradient(
    110deg,
    var(--color-accent),
    var(--color-purple),
    var(--color-blue),
    var(--color-accent)
  );
  background-size: 300% 100%;
  animation: edge-flow 10s linear infinite;
  -webkit-mask:
    linear-gradient(#000 0 0) content-box,
    linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask:
    linear-gradient(#000 0 0) content-box exclude,
    linear-gradient(#000 0 0);
  opacity: 0.6;
  pointer-events: none;
}

@keyframes edge-flow {
  to {
    background-position: 300% 0;
  }
}

.app-header__logo {
  text-decoration: none;
  flex-shrink: 0;
}

/* ---------- Links in the middle ---------- */
.app-header__nav {
  display: flex;
  align-items: center;
  margin: 0 auto;
}

.app-header__nav a {
  position: relative;
  display: inline-flex;
  align-items: center;
  padding: 9px 11px;
  border-radius: var(--radius-pill);
  color: var(--color-text-muted);
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
  white-space: nowrap; /* a menu label always stays on one line */
  transition:
    color 0.15s,
    background-color 0.15s;
}

.app-header__nav a:hover {
  color: var(--color-text);
  background: var(--color-surface-alt);
}

/* Vue Router adds this class to the link of the page you are on. */
.app-header__nav a.router-link-active {
  background: var(--gradient-brand);
  color: var(--color-on-accent);
  box-shadow: 0 6px 16px color-mix(in srgb, var(--color-accent) 38%, transparent);
}

/* ---------- Right side ---------- */
.app-header__actions {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.app-header__login {
  padding: 9px 12px;
  border-radius: var(--radius-pill);
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
}

.app-header__login:hover {
  background: var(--color-surface-alt);
}

.app-header__signup {
  padding: 9px 18px;
  border-radius: var(--radius-pill);
  background: var(--gradient-brand);
  color: var(--color-on-accent);
  font-size: 14px;
  font-weight: 700;
  text-decoration: none;
  box-shadow: 0 4px 14px color-mix(in srgb, var(--color-accent) 35%, transparent);
  transition:
    transform 0.15s,
    box-shadow 0.15s;
}

.app-header__signup:hover {
  transform: translateY(-1px);
  box-shadow: var(--shadow-glow);
}

/* The menu button only appears on small screens. */
.app-header__burger {
  display: none;
  width: 38px;
  height: 38px;
  place-items: center;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 12px;
  color: var(--color-text);
  cursor: pointer;
}

/* ---------- Phone menu ---------- */
.app-header__panel {
  display: grid;
  gap: 2px;
  margin-top: 8px;
  padding: var(--space-2);
  max-height: calc(100vh - 100px);
  overflow-y: auto;
  background: var(--header-bg);
  -webkit-backdrop-filter: blur(18px) saturate(1.5);
  backdrop-filter: blur(18px) saturate(1.5);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-card-hover);
  animation: panel-in 0.2s ease-out;
}

@keyframes panel-in {
  from {
    opacity: 0;
    transform: translateY(-8px);
  }
}

.app-header__section {
  margin: var(--space-2) var(--space-3) 0;
  padding-top: var(--space-3);
  border-top: 1px solid var(--color-border);
  color: var(--color-text-muted);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.app-header__row {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 13px var(--space-3);
  background: none;
  border: 0;
  border-radius: var(--radius-md);
  color: var(--color-text);
  font-family: inherit;
  font-size: 15px;
  font-weight: 600;
  text-align: left;
  text-decoration: none;
  cursor: pointer;
}

.app-header__row svg {
  color: var(--color-text-muted);
}

.app-header__row:hover,
.app-header__row.router-link-active {
  background: var(--color-surface-alt);
}

.app-header__row.router-link-active svg {
  color: var(--color-accent);
}

.app-header__row--cta {
  margin-top: var(--space-2);
  background: var(--gradient-brand);
  color: var(--color-on-accent);
}

.app-header__row--cta svg {
  color: var(--color-on-accent);
}

.app-header__row--cta:hover {
  background: var(--gradient-brand);
  filter: brightness(1.08);
}

/* ---------- Small screens: the links move behind the menu button (six links need about 980px) ---------- */
@media (max-width: 980px) {
  .app-header__nav,
  .app-header__login,
  .app-header__signup,
  .app-header__user {
    display: none;
  }

  .app-header__actions {
    margin-left: auto;
    gap: var(--space-2);
  }

  .app-header__bar {
    gap: var(--space-2);
    padding: 8px 10px 8px 12px;
  }

  .app-header__burger {
    display: grid;
  }
}

/* Phones: a logged-in person has two more buttons, which only fit next to the logo's picture. */
@media (max-width: 440px) {
  .app-header__logo--compact :deep(.logo__text) {
    display: none;
  }
}
</style>
