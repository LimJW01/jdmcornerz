<script setup>
import { RouterLink } from 'vue-router'
import { ArrowRight } from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import CallToAction from '@/shared/components/CallToAction.vue'
import CarListingCard from '@/modules/cars/components/CarListingCard.vue'
import GettingStarted from '@/modules/site/components/GettingStarted.vue'
import { useAsyncData } from '@/shared/composables/useAsyncData'
import { useAuth } from '@/modules/account/composables/useAuth'
import { fetchCarListings } from '@backend/cars/carListingService'
import { fetchSiteStats } from '@backend/site/statsService'

const { isLoggedIn } = useAuth()

// Live from the database. If one fails to load, the page simply goes without it.
const { data: latestCars } = useAsyncData(() => fetchCarListings(3))
const { data: stats } = useAsyncData(fetchSiteStats, {})

// Everything on the site. `stat` is the live number shown at the end of the row (statsService.js).
const sections = [
  {
    to: { name: 'workshops' },
    title: 'Workshops',
    text: 'Rotary, turbo, gearbox and restoration specialists, rated by real customers.',
    stat: 'workshops',
  },
  {
    to: { name: 'part-listings' },
    title: 'Half-cut and parts',
    text: 'Search used Japan parts by chassis code or engine.',
    stat: 'parts',
  },
  {
    to: { name: 'car-listings' },
    title: 'Cars for sale',
    text: 'From private sellers and dealers across Malaysia.',
    stat: 'cars',
  },
  {
    to: { name: 'rental-cars' },
    title: 'Car rentals',
    text: 'Rent a JDM car from its owner, or make an offer on the price.',
  },
  {
    to: { name: 'car-services' },
    title: 'Car services',
    text: 'Towing, road tax, insurance, inspections and JPJ runners.',
  },
  {
    to: { name: 'car-meets' },
    title: 'Meets and events',
    text: 'JDM meets, touge runs, track days and car shows.',
    stat: 'meets',
  },
  {
    to: { name: 'garage' },
    title: 'My garage',
    text: 'Service history for each car, with road tax and insurance reminders.',
  },
]

const steps = [
  {
    title: 'Find what you need',
    text: 'Filter workshops by brand and specialty, or search parts and cars by chassis code.',
  },
  {
    title: 'Book or get in touch',
    text: 'Request a service slot online, or message a seller straight away on WhatsApp.',
  },
  {
    title: 'Share your experience',
    text: 'After your service, leave a verified review and help the community choose well.',
  },
]
</script>

<template>
  <div class="home">
    <section class="home__intro">
      <h1>Everything your JDM needs, in one place.</h1>
      <div>
        <p>
          Trusted workshops, hard-to-find half-cut and used parts, and JDM cars to buy or rent,
          across Malaysia.
        </p>
        <div class="button-row">
          <BaseButton :to="{ name: 'car-listings' }">Browse cars</BaseButton>
          <BaseButton :to="{ name: 'workshops' }" variant="ghost">Find a workshop</BaseButton>
        </div>
      </div>
    </section>

    <section v-if="latestCars.length">
      <div class="home__heading">
        <h2>Latest cars</h2>
        <RouterLink :to="{ name: 'car-listings' }">See all cars</RouterLink>
      </div>
      <div class="home__cars">
        <CarListingCard v-for="car in latestCars" :key="car.id" :car="car" />
      </div>
    </section>

    <!-- First steps for members (hides itself once done) -->
    <GettingStarted v-if="isLoggedIn" />

    <nav aria-labelledby="home-sections">
      <h2 id="home-sections">Explore JDM Cornerz</h2>
      <RouterLink v-for="item in sections" :key="item.title" :to="item.to" class="home__row">
        <strong>{{ item.title }}</strong>
        <span class="home__row-text">{{ item.text }}</span>
        <span class="home__row-count">
          <template v-if="stats[item.stat]">{{ stats[item.stat] }} listed</template>
        </span>
        <ArrowRight :size="20" />
      </RouterLink>
    </nav>

    <section>
      <h2>How it works</h2>
      <ol class="home__steps">
        <li v-for="step in steps" :key="step.title">
          <h3>{{ step.title }}</h3>
          <p>{{ step.text }}</p>
        </li>
      </ol>
    </section>

    <CallToAction
      v-if="!isLoggedIn"
      title="Join Malaysia's JDM community"
      text="A free account lets you save cars and parts, book workshops, join meets and keep your garage on track. Run a workshop or sell cars? You can register your business after signing up."
      :to="{ name: 'signup' }"
      label="Create your free account"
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

/* ---------- The opening: a large line on the left, what it is and where to go on the right ---------- */
.home__intro {
  display: grid;
  grid-template-columns: minmax(0, 1.9fr) minmax(280px, 1fr);
  align-items: end;
  gap: var(--space-6) var(--space-8);
  padding-top: clamp(24px, 5vw, 72px);
}

.home__intro h1 {
  margin: 0;
  font-size: clamp(42px, 7vw, 92px);
  letter-spacing: -0.045em;
  line-height: 0.98;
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
  grid-template-columns: minmax(200px, 1fr) minmax(0, 2fr) 80px 20px;
  align-items: center;
  gap: var(--space-6);
  padding: 22px 0;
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

.home__row svg {
  transition: transform 0.2s;
}

.home__row:hover {
  border-top-color: var(--color-text);
}

.home__row:hover svg {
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
  .home__intro,
  .home__cars {
    grid-template-columns: minmax(0, 1fr);
  }

  /* name and arrow on the first line, the description under them */
  .home__row {
    grid-template-columns: minmax(0, 1fr) auto 20px;
    gap: 4px var(--space-3);
    padding: 18px 0;
  }

  .home__row-text {
    grid-row: 2;
    grid-column: 1 / -1;
  }
}
</style>
