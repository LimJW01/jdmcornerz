<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { ArrowRight } from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import CallToAction from '@/modules/site/components/CallToAction.vue'
import PartRender from '@/shared/art/PartRender.vue'
import CarListingCard from '@/modules/cars/components/CarListingCard.vue'
import EngineHero from '@/modules/site/components/EngineHero.vue'
import GettingStarted from '@/modules/site/components/GettingStarted.vue'
import { useAsyncData } from '@/shared/composables/useAsyncData'
import { useAuth } from '@/modules/account/composables/useAuth'
import { fetchCarListings } from '@backend/cars/carListingService'
import { fetchSiteStats } from '@backend/site/statsService'
import { t } from '@/shared/composables/useLanguage'

const { isLoggedIn, isWorkshop } = useAuth()

// Live from the database. If one fails to load, the page simply goes without it.
const { data: latestCars } = useAsyncData(() => fetchCarListings(3))
const { data: stats } = useAsyncData(fetchSiteStats, {})

// Everything on the site. `part` is the picture in front (PartRender.vue), `stat` the live number
// at the end of the row (statsService.js), `personal` leaves it out for a workshop.
const SECTIONS = [
  {
    to: { name: 'workshops' },
    get title() {
      return t('Workshops')
    },
    get text() {
      return t('Rotary, turbo, gearbox and restoration specialists, rated by real customers.')
    },
    part: 'lift',
    stat: 'workshops',
  },
  {
    to: { name: 'part-listings' },
    get title() {
      return t('Half-cut and parts')
    },
    get text() {
      return t('Search used Japan parts by chassis code or engine.')
    },
    part: 'half-cut',
    stat: 'parts',
  },
  {
    to: { name: 'car-listings' },
    get title() {
      return t('Cars for sale')
    },
    get text() {
      return t('From private sellers and dealers across Malaysia.')
    },
    part: 'for-sale',
    stat: 'cars',
  },
  {
    to: { name: 'car-rentals' },
    get title() {
      return t('Car rentals')
    },
    get text() {
      return t('Licensed rental companies, booked on their own website.')
    },
    part: 'rental',
  },
  {
    to: { name: 'car-services' },
    get title() {
      return t('Car services')
    },
    get text() {
      return t('Towing, road tax, insurance, inspections and JPJ runners.')
    },
    part: 'tow-truck',
  },
  {
    to: { name: 'car-meets' },
    get title() {
      return t('Meets and events')
    },
    get text() {
      return t('JDM meets, touge runs, track days and car shows.')
    },
    part: 'meet',
    stat: 'meets',
  },
  {
    to: { name: 'garage' },
    get title() {
      return t('My garage')
    },
    get text() {
      return t('Service history for each car, with road tax and insurance reminders.')
    },
    part: 'garage',
    personal: true,
  },
]
const sections = computed(() => SECTIONS.filter((item) => !(isWorkshop.value && item.personal)))

const steps = [
  {
    get title() {
      return t('Find what you need')
    },
    get text() {
      return t('Filter workshops by brand and specialty, or search parts and cars by chassis code.')
    },
  },
  {
    get title() {
      return t('Book or get in touch')
    },
    get text() {
      return t('Request a service slot online, or message a seller straight away on WhatsApp.')
    },
  },
  {
    get title() {
      return t('Share your experience')
    },
    get text() {
      return t('After your service, leave a verified review and help the community choose well.')
    },
  },
]
</script>

<template>
  <div class="home">
    <EngineHero class="home__intro">
      <h1>{{ t('Everything your JDM needs, in one place.') }}</h1>
      <p>
        {{
          t(
            'Trusted workshops, hard-to-find half-cut and used parts, and JDM cars to buy or rent, across Malaysia.',
          )
        }}
      </p>
      <div class="button-row">
        <template v-if="isWorkshop">
          <BaseButton :to="{ name: 'workshop-dashboard' }">{{
            t('Open your dashboard')
          }}</BaseButton>
          <BaseButton :to="{ name: 'part-listings' }" variant="ghost">{{
            t('Find parts')
          }}</BaseButton>
        </template>
        <template v-else>
          <BaseButton :to="{ name: 'car-listings' }">{{ t('Browse cars') }}</BaseButton>
          <BaseButton :to="{ name: 'workshops' }" variant="ghost">{{
            t('Find a workshop')
          }}</BaseButton>
        </template>
      </div>
    </EngineHero>

    <section v-if="latestCars.length" class="rise-in">
      <div class="home__heading">
        <h2>{{ t('Latest cars') }}</h2>
        <RouterLink :to="{ name: 'car-listings' }">{{ t('See all cars') }}</RouterLink>
      </div>
      <div class="home__cars">
        <CarListingCard v-for="car in latestCars" :key="car.id" :car="car" />
      </div>
    </section>

    <!-- First steps for car owners (hides itself once done) -->
    <GettingStarted v-if="isLoggedIn && !isWorkshop" />

    <nav aria-labelledby="home-sections">
      <h2 id="home-sections">{{ t('Explore JDM Cornerz') }}</h2>
      <RouterLink v-for="item in sections" :key="item.title" :to="item.to" class="home__row">
        <PartRender :name="item.part" class="home__row-part" />
        <strong>{{ item.title }}</strong>
        <span class="home__row-text">{{ item.text }}</span>
        <span class="home__row-count">
          <template v-if="stats[item.stat]">{{
            t('{count} listed', { count: stats[item.stat] })
          }}</template>
        </span>
        <ArrowRight :size="20" />
      </RouterLink>
    </nav>

    <section class="rise-in">
      <h2>{{ t('How it works') }}</h2>
      <ol class="home__steps">
        <li v-for="step in steps" :key="step.title">
          <h3>{{ step.title }}</h3>
          <p>{{ step.text }}</p>
        </li>
      </ol>
    </section>

    <CallToAction
      v-if="!isLoggedIn"
      :title="t('Join Malaysia\'s JDM community')"
      :text="
        t(
          'A free account lets you save cars and parts, book workshops, join meets and keep your garage on track. Run a workshop or sell cars? You can register your business after signing up.',
        )
      "
      :to="{ name: 'signup' }"
      :label="t('Create your free account')"
    />
  </div>
</template>

<style scoped>
.home {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-section);
}

.home h2 {
  margin: 0 0 var(--space-6);
  font-size: 26px;
}

/* ---------- The words of the opening ---------- */
.home__intro h1 {
  margin: 0 0 var(--space-6);
  font-size: clamp(27px, 3.5vw, 48px);
  line-height: 1.22;
}

.home__intro p {
  margin: 0 0 var(--space-6);
  color: var(--color-text-muted);
  font-size: 18px;
  line-height: 1.5;
}

/* ---------- Latest cars ---------- */
.home__heading {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--space-4);
}

.home__heading a {
  text-underline-offset: 4px;
}

.home__cars {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--space-8) var(--space-6);
}

/* ---------- Everything on the site, one ruled row each ---------- */
.home__row {
  display: grid;
  position: relative;
  grid-template-columns: 96px minmax(180px, 1fr) minmax(0, 2fr) 80px 20px;
  align-items: center;
  gap: var(--space-6);
  padding: 10px 0;
  border-top: 1px solid var(--color-border);
  text-decoration: none;
}

.home__row:last-child {
  border-bottom: 1px solid var(--color-border);
}

.home__row strong {
  font-size: 22px;
  font-weight: 500;
  letter-spacing: -0.02em;
}

.home__row-text,
.home__row-count {
  color: var(--color-text-muted);
}

.home__row-count {
  text-align: right;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.home__row > svg:last-of-type {
  transition: transform 0.2s;
}

/* on hover the LED strip runs along the bottom and the name moves over, as if pulled forward */
.home__row::after {
  content: '';
  position: absolute;
  right: 0;
  bottom: -1px;
  left: 0;
  height: 3px;
  background: var(--led-strip);
  clip-path: inset(0 100% 0 0);
  transition: clip-path 0.5s steps(40);
}

.home__row:is(:hover, :focus-visible)::after {
  clip-path: inset(0);
}

.home__row strong {
  transition: transform 0.25s ease-out;
}

.home__row:hover strong {
  transform: translateX(10px);
}

.home__row:hover > svg:last-of-type {
  transform: translateX(4px);
}

/* ---------- How it works ---------- */
.home__steps {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: var(--space-6) var(--space-8);
  margin: 0;
  padding: 0;
  list-style: none;
}

.home__steps h3 {
  margin: 0 0 var(--space-2);
  font-size: 18px;
}

.home__steps p {
  max-width: 40ch;
  margin: 0;
  color: var(--color-text-muted);
}

/* ---------- Small screens ---------- */
@media (max-width: 820px) {
  .home__cars {
    grid-template-columns: minmax(0, 1fr);
  }

  /* the drawing on the left; name and arrow on the first line, the description under them */
  .home__row {
    grid-template-columns: 72px minmax(0, 1fr) auto 20px;
    gap: 2px var(--space-3);
  }

  .home__row-part {
    grid-row: 1 / 3;
  }

  .home__row-text {
    grid-row: 2;
    grid-column: 2 / -1;
    font-size: 14px;
  }
}
</style>
