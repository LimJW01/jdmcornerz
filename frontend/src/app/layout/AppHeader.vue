<script setup>
import { computed, ref, watch } from 'vue'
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
  MessagesSquare,
  Pencil,
  Settings,
  ShieldCheck,
  Store,
  UserPlus,
  Users,
  Warehouse,
  Wrench,
  X,
} from 'lucide-vue-next'
import AppLogo from '@/shared/art/AppLogo.vue'
import BaseButton from '@/shared/components/BaseButton.vue'
import AppointmentsShortcut from '@/modules/notifications/components/AppointmentsShortcut.vue'
import NotificationBell from '@/modules/notifications/components/NotificationBell.vue'
import LanguageMenu from '@/app/layout/LanguageMenu.vue'
import ThemeToggle from '@/app/layout/ThemeToggle.vue'
import UserMenu from '@/app/layout/UserMenu.vue'
import { useAuth } from '@/modules/account/composables/useAuth'
import { useAppointments } from '@/modules/notifications/composables/useAppointments'
import { showToast } from '@/shared/composables/useToast'
import { signOut } from '@backend/account/authService'
import { reportError } from '@backend/shared/errorReportService'
import { t } from '@/shared/composables/useLanguage'

const route = useRoute()
const router = useRouter()
const { user, isLoggedIn, role, isAdmin, isWorkshop, displayName } = useAuth()
const accountName = computed(() => displayName.value || user.value?.email || '')

// On phones the links are hidden behind a button. This remembers whether they are showing.
const menuOpen = ref(false)

// Close the phone menu after choosing a page.
watch(
  () => route.fullPath,
  () => {
    menuOpen.value = false
  },
)

const PARTS = {
  get label() {
    return t('Parts')
  },
  to: { name: 'part-listings' },
  icon: Cog,
}
const CARS = {
  get label() {
    return t('Cars')
  },
  to: { name: 'car-listings' },
  icon: CarFront,
}
const MEETS = {
  get label() {
    return t('Meets')
  },
  to: { name: 'car-meets' },
  icon: CalendarDays,
}

const { isWorker, workshopToAnswer } = useAppointments()
const dashboardLink = computed(() => ({
  label: t('Dashboard'),
  to: { name: 'workshop-dashboard' },
  icon: LayoutDashboard,
  count: workshopToAnswer.value,
}))

// Links in the middle of the bar. A workshop gets its own work first (`count`: requests to answer),
// without the pages for finding a workshop, a rental company or a car service. Someone who works at a
// workshop gets its dashboard next to the usual pages.
const mainLinks = computed(() =>
  isWorkshop.value
    ? [
        dashboardLink.value,
        { label: t('Quotes'), to: { name: 'workshop-quotes' }, icon: MessagesSquare },
        { label: t('Edit your page'), to: { name: 'edit-workshop' }, icon: Pencil },
        { label: t('Workers'), to: { name: 'workshop-workers' }, icon: Users },
        PARTS,
        CARS,
        MEETS,
      ]
    : [
        ...(isWorker.value ? [dashboardLink.value] : []),
        { label: t('Workshops'), to: { name: 'workshops' }, icon: Wrench },
        PARTS,
        CARS,
        { label: t('Rentals'), to: { name: 'car-rentals' }, icon: KeyRound },
        { label: t('Services'), to: { name: 'car-services' }, icon: ClipboardCheck },
        MEETS,
      ],
)

// Links inside the avatar menu (only for logged-in people). A workshop does not get the pages for
// someone's own car.
const accountLinks = computed(() => {
  const links = [
    { label: t('My Car Listings'), to: { name: 'my-car-listings' }, icon: ClipboardList },
    { label: t('My Part Listings'), to: { name: 'my-part-listings' }, icon: Cog },
  ]
  if (!isWorkshop.value) {
    links.unshift(
      { label: t('My Garage'), to: { name: 'garage' }, icon: Warehouse },
      { label: t('My Bookings'), to: { name: 'my-bookings' }, icon: CalendarCheck },
      { label: t('My Quotes'), to: { name: 'my-quote-requests' }, icon: MessagesSquare },
      { label: t('Find My Car'), to: { name: 'wanted-cars' }, icon: CarFront },
    )
  }
  links.push({ label: t('Saved'), to: { name: 'saved-items' }, icon: Heart })
  if (role.value === 'service') {
    links.push({
      label: t('Service Dashboard'),
      to: { name: 'service-dashboard' },
      icon: LayoutDashboard,
    })
  }
  if (role.value === 'owner') {
    links.push({
      label: t('Register My Business'),
      to: { name: 'business-application' },
      icon: Store,
    })
  }
  if (isAdmin.value) {
    links.push({ label: t('Admin'), to: { name: 'admin' }, icon: ShieldCheck })
  }
  links.push({ label: t('Account Settings'), to: { name: 'account-settings' }, icon: Settings })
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
  showToast(t('You are logged out'))
  router.push({ name: 'home' })
}
</script>

<template>
  <header class="app-header" @keydown.esc="menuOpen = false">
    <div class="app-header__bar">
      <RouterLink
        :to="{ name: 'home' }"
        class="app-header__logo"
        :class="{ 'app-header__logo--compact': isLoggedIn }"
        :aria-label="t('JDM Cornerz, home')"
      >
        <AppLogo />
      </RouterLink>

      <nav class="app-header__nav" :aria-label="t('Main')">
        <RouterLink v-for="link in mainLinks" :key="link.label" :to="link.to">
          {{ link.label }}
          <span
            v-if="link.count"
            class="tab__count"
            :aria-label="t('{count} to answer', { count: link.count })"
          >
            {{ link.count }}
          </span>
        </RouterLink>
      </nav>

      <div class="app-header__actions">
        <LanguageMenu />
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
          <RouterLink :to="{ name: 'login' }" class="app-header__login">{{
            t('Log in')
          }}</RouterLink>
          <BaseButton :to="{ name: 'signup' }" class="app-header__signup">{{
            t('Sign up')
          }}</BaseButton>
        </template>

        <button
          type="button"
          class="top-bar-button app-header__burger"
          :aria-expanded="menuOpen"
          aria-controls="app-header-panel"
          :aria-label="menuOpen ? t('Close menu') : t('Open menu')"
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
        <span v-if="link.count" class="tab__count">{{
          t('{count} to answer', { count: link.count })
        }}</span>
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
          <LogOut :size="19" /> {{ t('Log out') }}
        </button>
      </template>
      <template v-else>
        <RouterLink :to="{ name: 'login' }" class="app-header__row"
          ><LogIn :size="19" /> {{ t('Log in') }}</RouterLink
        >
        <RouterLink :to="{ name: 'signup' }" class="app-header__row app-header__row--cta">
          <UserPlus :size="19" /> {{ t('Create free account') }}
        </RouterLink>
      </template>
    </div>
  </header>
</template>

<style scoped>
/* A plain bar with a thin line under it, which stays at the top while you scroll. */
.app-header {
  position: sticky;
  top: 0;
  z-index: 20;
  border-bottom: 1px solid var(--color-border);
  background: var(--color-bg);
}

.app-header__bar {
  display: flex;
  align-items: center;
  gap: var(--space-6);
  max-width: var(--page-max-width);
  height: 64px;
  margin: 0 auto;
  padding: 0 var(--page-gutter);
}

.app-header__logo {
  text-decoration: none;
  flex-shrink: 0;
}

/* ---------- Links in the middle ---------- */
.app-header__nav {
  --link-space: 14px; /* on either side of a link */

  display: flex;
  align-self: stretch;
  margin: 0 auto;
}

.app-header__nav a {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  position: relative;
  padding: 0 var(--link-space);
  color: var(--color-text-muted);
  text-decoration: none;
  white-space: nowrap; /* a menu label always stays on one line */
  transition: color 0.15s;
}

.app-header__nav a:hover {
  color: var(--color-text);
}

/* The LED strip along the bar's edge opens from the middle, and stays on for the page you are on
   (Vue Router adds router-link-active to its link). */
.app-header__nav a::after {
  content: '';
  position: absolute;
  right: var(--link-space);
  bottom: -1px;
  left: var(--link-space);
  height: 3px;
  background: var(--color-led);
  clip-path: inset(0 50%);
  transition: clip-path 0.22s ease-out;
}

.app-header__nav a:hover::after,
.app-header__nav a.router-link-active::after {
  clip-path: inset(0);
}

.app-header__nav a.router-link-active {
  color: var(--color-text);
}

/* ---------- Right side ---------- */
.app-header__actions {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.app-header__login {
  padding: 8px 14px;
  border-radius: var(--radius-md);
  text-decoration: none;
  white-space: nowrap;
}

.app-header__login:hover {
  background: var(--color-surface-alt);
}

/* The menu button only appears on small screens. */
.app-header__burger {
  display: none;
}

/* ---------- Phone menu ---------- */
.app-header__panel {
  display: grid;
  max-height: calc(100dvh - 64px);
  padding: var(--space-2) var(--page-gutter) var(--space-6);
  overflow-y: auto;
  border-top: 1px solid var(--color-border);
  animation: fade-up 0.15s ease-out;
}

.app-header__section {
  margin: var(--space-4) 0 var(--space-1);
  padding-top: var(--space-4);
  border-top: 1px solid var(--color-border);
  color: var(--color-text-muted);
  font-size: 13px;
}

.app-header__row {
  display: flex;
  align-items: center;
  gap: 14px;
  width: 100%;
  padding: 13px 0;
  background: none;
  border: 0;
  color: var(--color-text);
  font-family: inherit;
  font-size: 17px;
  text-align: left;
  text-decoration: none;
  cursor: pointer;
}

.app-header__row svg {
  color: var(--color-text-muted);
}

.app-header__row.router-link-active {
  font-weight: 600;
}

.app-header__row.router-link-active svg {
  color: inherit;
}

.app-header__row--cta {
  justify-content: center;
  margin-top: var(--space-3);
  border-radius: var(--radius-md);
  background: var(--color-action);
  color: var(--color-on-action);
}

.app-header__row--cta svg {
  color: inherit;
}

/* A workshop and a worker have a seventh link, which needs a little more room. */
@media (max-width: 1080px) {
  .app-header__nav {
    --link-space: 9px;
  }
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
  }

  .app-header__burger {
    display: grid;
  }
}

/* Phones: a logged-in person's extra buttons only fit next to the logo's picture. */
@media (max-width: 430px) {
  .app-header__logo--compact :deep(.logo__name) {
    display: none;
  }
}
</style>
