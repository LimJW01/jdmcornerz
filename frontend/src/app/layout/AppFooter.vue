<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useAuth } from '@/modules/account/composables/useAuth'
import AppLogo from '@/shared/art/AppLogo.vue'
import wheelPicture from '@/shared/art/renders/wheel-front.webp'
import { t } from '@/shared/composables/useLanguage'

// The footer at the bottom of every page: logo, link columns and copyright.

const year = new Date().getFullYear()

const { isLoggedIn, isWorkshop } = useAuth()

const MY_LISTINGS = [
  {
    get label() {
      return t('My car listings')
    },
    to: { name: 'my-car-listings' },
  },
  {
    get label() {
      return t('My part listings')
    },
    to: { name: 'my-part-listings' },
  },
]
const SAVED = {
  get label() {
    return t('Saved')
  },
  to: { name: 'saved-items' },
}
const SETTINGS = {
  get label() {
    return t('Account settings')
  },
  to: { name: 'account-settings' },
}

const columns = computed(() => [
  {
    title: t('Explore'),
    links: [
      { label: t('Trusted workshops'), to: { name: 'workshops' } },
      { label: t('Half-cut & parts'), to: { name: 'part-listings' } },
      { label: t('Cars for sale'), to: { name: 'car-listings' } },
      { label: t('Car buying guide'), to: { name: 'car-buying-guide' } },
      { label: t('Car rentals'), to: { name: 'car-rentals' } },
      { label: t('Car services'), to: { name: 'car-services' } },
      { label: t('Car meets & events'), to: { name: 'car-meets' } },
    ],
  },
  isWorkshop.value
    ? {
        title: t('Your workshop'),
        links: [
          { label: t('Dashboard'), to: { name: 'workshop-dashboard' } },
          { label: t('Quotes'), to: { name: 'workshop-quotes' } },
          { label: t('Edit your page'), to: { name: 'edit-workshop' } },
          { label: t('Workers'), to: { name: 'workshop-workers' } },
          ...MY_LISTINGS,
          SAVED,
          SETTINGS,
        ],
      }
    : {
        title: t('Your account'),
        links: [
          { label: t('My garage'), to: { name: 'garage' } },
          { label: t('My bookings'), to: { name: 'my-bookings' } },
          { label: t('My quotes'), to: { name: 'my-quote-requests' } },
          { label: t('Find my car'), to: { name: 'wanted-cars' } },
          ...MY_LISTINGS,
          SAVED,
          SETTINGS,
        ],
      },
  {
    title: 'JDM Cornerz',
    links: [
      { label: t('About us'), to: { name: 'about' } },
      ...(isWorkshop.value
        ? []
        : [{ label: t('Register your business'), to: { name: 'business-application' } }]),
      ...(isLoggedIn.value
        ? []
        : [
            { label: t('Log in'), to: { name: 'login' } },
            { label: t('Create account'), to: { name: 'signup' } },
          ]),
    ],
  },
])
</script>

<template>
  <footer class="app-footer">
    <img :src="wheelPicture" alt="" class="app-footer__wheel" loading="lazy" />
    <div class="app-footer__inner">
      <div class="app-footer__brand">
        <RouterLink
          :to="{ name: 'home' }"
          class="app-footer__logo"
          :aria-label="t('JDM Cornerz, home')"
        >
          <AppLogo />
        </RouterLink>
        <p>
          {{
            t(
              'Trusted workshops, hard-to-find parts, JDM cars to buy or rent, and car services, all in one place for car lovers in Malaysia.',
            )
          }}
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
      {{ t('© {year} JDM Cornerz. Made for JDM lovers in Malaysia.', { year }) }}
      <RouterLink :to="{ name: 'privacy' }">{{ t('Privacy Policy') }}</RouterLink>
      <RouterLink :to="{ name: 'terms' }">{{ t('Terms of Use') }}</RouterLink>
    </div>
  </footer>
</template>

<style scoped>
.app-footer {
  position: relative;
  margin-top: var(--space-section);
  border-top: 1px solid var(--color-border);
  overflow: clip;
}

/* a big wheel, half out of the corner, that rolls as the page is scrolled */
.app-footer__wheel {
  position: absolute;
  right: -110px;
  bottom: -150px;
  width: 340px;
  pointer-events: none;
}

.app-footer__inner,
.app-footer__bottom {
  position: relative;
}

@supports (animation-timeline: scroll()) {
  .app-footer__wheel {
    animation: spin linear reverse;
    animation-timeline: scroll(root);
  }
}

.app-footer__inner,
.app-footer__bottom {
  max-width: var(--page-max-width);
  margin: 0 auto;
  padding-inline: var(--page-gutter);
}

.app-footer__inner {
  padding-block: 56px;
  display: grid;
  grid-template-columns: 2fr repeat(3, 1fr);
  gap: var(--space-8) var(--space-6);
}

.app-footer__logo {
  display: inline-block;
  text-decoration: none;
}

.app-footer__brand p {
  margin: var(--space-4) 0 0;
  max-width: 340px;
  color: var(--color-text-muted);
}

.app-footer__column {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.app-footer__column h2 {
  margin: 0 0 var(--space-1);
  font-size: 15px;
  letter-spacing: 0;
}

.app-footer__column a {
  color: var(--color-text-muted);
  text-decoration: none;
  width: fit-content;
}

.app-footer__column a:hover,
.app-footer__bottom a:hover {
  color: var(--color-text);
}

.app-footer__bottom {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2) var(--space-6);
  padding-bottom: var(--space-8);
  font-size: 14px;
  color: var(--color-text-muted);
}

.app-footer__bottom a {
  color: inherit;
}

/* Phones: the wheel gets its own space under the links. */
@media (max-width: 900px) {
  .app-footer {
    padding-bottom: 130px;
  }

  .app-footer__wheel {
    right: -70px;
    bottom: -100px;
    width: 250px;
  }

  .app-footer__inner {
    grid-template-columns: 1fr 1fr;
  }

  .app-footer__brand {
    grid-column: 1 / -1;
  }
}
</style>
