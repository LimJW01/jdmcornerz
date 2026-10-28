<script setup>
import { RouterLink } from 'vue-router'
import {
  ArrowRight,
  CalendarCheck,
  CarFront,
  Cog,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Warehouse,
  Wrench,
} from 'lucide-vue-next'
import HeroArt from '@/components/home/HeroArt.vue'
import { useAsyncData } from '@/composables/useAsyncData'
import { useAuth } from '@/composables/useAuth'
import { fetchSiteStats } from '@/services/statsService'

const { isLoggedIn } = useAuth()

// Live numbers from the database. While loading (or if it fails) the numbers show as "-".
const { data: stats } = useAsyncData(fetchSiteStats, null)

const statItems = [
  { key: 'workshops', label: 'Trusted workshops', icon: Wrench },
  { key: 'parts', label: 'Half-cut & parts listings', icon: Cog },
  { key: 'cars', label: 'Cars for sale', icon: CarFront },
]

// Each feature tile has its own colour, taken from the colour system in tokens.css.
const tiles = [
  {
    to: '/workshops',
    icon: Wrench,
    title: 'Trusted workshops',
    text: 'Rotary, turbo, gearbox and restoration specialists, rated by real customers.',
    color: 'var(--color-blue)',
    soft: 'var(--color-blue-soft)',
  },
  {
    to: '/parts',
    icon: Cog,
    title: 'Half-cut & parts',
    text: 'Search used Japan parts by chassis code or engine, from sellers you can trust.',
    color: 'var(--color-amber)',
    soft: 'var(--color-amber-soft)',
  },
  {
    to: '/cars',
    icon: CarFront,
    title: 'Cars for sale',
    text: 'Buy or sell JDM cars with photos, from private sellers and dealers.',
    color: 'var(--color-accent)',
    soft: 'var(--color-accent-soft)',
  },
  {
    to: '/garage',
    icon: Warehouse,
    title: 'My garage',
    text: 'Keep your cars and their modifications together, and book services in a tap.',
    color: 'var(--color-teal)',
    soft: 'var(--color-teal-soft)',
  },
]

const steps = [
  {
    icon: Search,
    title: 'Find what you need',
    text: 'Filter workshops by brand and specialty, or search parts and cars by chassis code.',
  },
  {
    icon: CalendarCheck,
    title: 'Book or get in touch',
    text: 'Request a service slot online, or message a seller straight away on WhatsApp.',
  },
  {
    icon: Star,
    title: 'Share your experience',
    text: 'After your service, leave a verified review and help the community choose well.',
  },
]
</script>

<template>
  <div class="home">
    <!-- Hero banner -->
    <section class="hero">
      <div class="hero__copy">
        <span class="hero__eyebrow"><Sparkles :size="14" /> Malaysia's JDM community hub</span>
        <h1>Everything your JDM needs, in one place.</h1>
        <p>
          Find trusted workshops by brand and specialty, source hard-to-find half-cut and used
          parts, and buy or sell your next JDM car.
        </p>
        <div class="hero__actions">
          <RouterLink to="/workshops" class="hero__button hero__button--solid">
            Find a workshop <ArrowRight :size="16" />
          </RouterLink>
          <RouterLink to="/cars" class="hero__button hero__button--outline">Browse cars</RouterLink>
        </div>
        <ul class="hero__points">
          <li><ShieldCheck :size="16" /> Verified reviews</li>
          <li><ShieldCheck :size="16" /> Free to use</li>
          <li><ShieldCheck :size="16" /> Made for Malaysia</li>
        </ul>
      </div>
      <HeroArt class="hero__art" />
    </section>

    <!-- Live numbers -->
    <section class="stats" aria-label="Site statistics">
      <div v-for="item in statItems" :key="item.key" class="stats__item">
        <span class="stats__icon"><component :is="item.icon" :size="22" /></span>
        <div>
          <strong>{{ stats ? stats[item.key] : '-' }}</strong>
          <span>{{ item.label }}</span>
        </div>
      </div>
    </section>

    <!-- Feature tiles -->
    <section>
      <h2 class="section-title">Explore JDM Cornerz</h2>
      <div class="tile-grid">
        <RouterLink
          v-for="tile in tiles"
          :key="tile.to"
          :to="tile.to"
          class="home-tile"
          :style="{ '--tile-color': tile.color, '--tile-soft': tile.soft }"
        >
          <span class="home-tile__icon"><component :is="tile.icon" :size="24" /></span>
          <h3>{{ tile.title }}</h3>
          <p>{{ tile.text }}</p>
          <span class="home-tile__link">Explore <ArrowRight :size="15" /></span>
        </RouterLink>
      </div>
    </section>

    <!-- How it works -->
    <section>
      <h2 class="section-title">How it works</h2>
      <ol class="steps">
        <li v-for="(step, index) in steps" :key="step.title" class="steps__item">
          <span class="steps__number">{{ index + 1 }}</span>
          <component :is="step.icon" :size="26" class="steps__icon" />
          <h3>{{ step.title }}</h3>
          <p>{{ step.text }}</p>
        </li>
      </ol>
    </section>

    <!-- Call to action -->
    <section v-if="!isLoggedIn" class="cta">
      <div>
        <h2>Run a workshop or sell parts?</h2>
        <p>Create a free account to get bookings, list cars, and build your reputation.</p>
      </div>
      <RouterLink to="/signup" class="cta__button">Create your free account</RouterLink>
    </section>
  </div>
</template>

<style scoped>
.home {
  display: grid;
  gap: var(--space-8);
}

/* ---------- Hero ---------- */
.hero {
  position: relative;
  overflow: hidden;
  display: grid;
  grid-template-columns: 1.05fr 0.95fr;
  align-items: center;
  gap: var(--space-6);
  padding: 44px 40px;
  border-radius: 24px;
  background: var(--gradient-hero);
  color: #fff;
  box-shadow: 0 24px 60px rgba(150, 20, 70, 0.28);
}

/* decorative orange glow and a fine grid inside the banner */
.hero::before {
  content: '';
  position: absolute;
  inset: 0;
  background:
    radial-gradient(520px 320px at 100% 0%, rgba(255, 140, 60, 0.45), transparent 70%),
    radial-gradient(420px 300px at 0% 100%, rgba(120, 60, 255, 0.4), transparent 70%);
  pointer-events: none;
}

.hero::after {
  content: '';
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(255, 255, 255, 0.07) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, 0.07) 1px, transparent 1px);
  background-size: 36px 36px;
  mask-image: linear-gradient(120deg, transparent 20%, #000 100%);
  -webkit-mask-image: linear-gradient(120deg, transparent 20%, #000 100%);
  pointer-events: none;
}

.hero__copy,
.hero__art {
  position: relative;
  z-index: 1;
}

.hero__eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: var(--radius-pill);
  background: rgba(255, 255, 255, 0.16);
  border: 1px solid rgba(255, 255, 255, 0.3);
  font-size: 12.5px;
  font-weight: 600;
}

.hero h1 {
  margin: var(--space-4) 0 var(--space-3);
  font-size: 40px;
  line-height: 1.1;
  color: #fff;
  background: none;
  -webkit-text-fill-color: #fff;
}

.hero p {
  margin: 0 0 var(--space-6);
  max-width: 480px;
  font-size: 16px;
  line-height: 1.6;
  color: rgba(255, 255, 255, 0.92);
}

.hero__actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
}

.hero__button {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 12px 22px;
  border-radius: var(--radius-md);
  font-weight: 700;
  font-size: 15px;
  text-decoration: none;
  transition:
    transform 0.15s,
    box-shadow 0.15s;
}

.hero__button:hover {
  transform: translateY(-2px);
}

.hero__button--solid {
  background: #fff;
  color: #a3195b;
  box-shadow: 0 8px 22px rgba(30, 0, 60, 0.3);
}

.hero__button--outline {
  border: 2px solid rgba(255, 255, 255, 0.8);
  color: #fff;
}

.hero__points {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2) var(--space-4);
  list-style: none;
  margin: var(--space-6) 0 0;
  padding: 0;
  font-size: 13px;
  font-weight: 500;
}

.hero__points li {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

/* ---------- Stats ---------- */
.stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: var(--space-4);
  margin-top: calc(var(--space-6) * -1); /* tucks up under the banner */
  padding: 0 var(--space-4);
  position: relative;
  z-index: 2;
}

.stats__item {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-4);
  background: var(--color-card);
  -webkit-backdrop-filter: blur(12px);
  backdrop-filter: blur(12px);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-card);
}

.stats__icon {
  display: grid;
  place-items: center;
  width: 46px;
  height: 46px;
  border-radius: var(--radius-md);
  background: var(--gradient-cool);
  color: #fff;
}

.stats__item strong {
  display: block;
  font-family: var(--font-heading);
  font-size: 26px;
  line-height: 1.1;
}

.stats__item span:not(.stats__icon) {
  font-size: 13px;
  color: var(--color-text-muted);
}

/* ---------- Section titles ---------- */
.section-title {
  margin: 0 0 var(--space-4);
  font-size: 22px;
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.section-title::before {
  content: '';
  width: 5px;
  height: 22px;
  border-radius: 3px;
  background: var(--gradient-brand);
}

/* ---------- Feature tiles ---------- */
/* Four across on wide screens, two across on tablets, one on phones. */
.tile-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
  gap: 16px;
}

.tile-grid > * {
  animation: fade-up 0.5s ease-out backwards;
}

.tile-grid > *:nth-child(2) {
  animation-delay: 0.05s;
}

.tile-grid > *:nth-child(3) {
  animation-delay: 0.1s;
}

.tile-grid > *:nth-child(4) {
  animation-delay: 0.15s;
}

.home-tile {
  display: block;
  position: relative;
  overflow: hidden;
  background: var(--color-card);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-card);
  padding: var(--space-6) var(--space-4) var(--space-4);
  text-decoration: none;
  transition:
    transform 0.2s,
    box-shadow 0.2s,
    border-color 0.2s;
}

/* a coloured glow in the corner that brightens on hover */
.home-tile::before {
  content: '';
  position: absolute;
  top: -60px;
  right: -60px;
  width: 160px;
  height: 160px;
  border-radius: 50%;
  background: var(--tile-soft);
  filter: blur(20px);
  opacity: 0.9;
  transition: transform 0.3s;
}

.home-tile:hover {
  transform: translateY(-4px);
  border-color: var(--tile-color);
  box-shadow: var(--shadow-card-hover);
}

.home-tile:hover::before {
  transform: scale(1.4);
}

.home-tile > * {
  position: relative;
}

.home-tile__icon {
  display: grid;
  place-items: center;
  width: 50px;
  height: 50px;
  border-radius: 14px;
  background: var(--tile-soft);
  color: var(--tile-color);
  margin-bottom: var(--space-4);
}

.home-tile h3 {
  margin: 0 0 var(--space-2);
  font-size: 18px;
}

.home-tile p {
  margin: 0 0 var(--space-4);
  color: var(--color-text-muted);
  font-size: 14px;
}

.home-tile__link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  font-weight: 700;
  color: var(--tile-color);
}

.home-tile:hover .home-tile__link svg {
  transform: translateX(4px);
}

.home-tile__link svg {
  transition: transform 0.2s;
}

/* ---------- How it works ---------- */
.steps {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: var(--space-4);
  counter-reset: step;
}

.steps__item {
  position: relative;
  padding: var(--space-6) var(--space-4) var(--space-4);
  background: var(--color-card);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-card);
}

.steps__number {
  position: absolute;
  top: -14px;
  left: var(--space-4);
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: var(--gradient-brand);
  color: #fff;
  font-family: var(--font-heading);
  font-weight: 700;
  font-size: 14px;
  box-shadow: 0 4px 12px color-mix(in srgb, var(--color-accent) 40%, transparent);
}

.steps__icon {
  color: var(--color-blue);
  margin-bottom: var(--space-3);
}

.steps__item h3 {
  margin: 0 0 var(--space-2);
  font-size: 17px;
}

.steps__item p {
  margin: 0;
  color: var(--color-text-muted);
  font-size: 14px;
}

/* ---------- Call to action ---------- */
.cta {
  position: relative;
  overflow: hidden;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  padding: 32px 36px;
  border-radius: 22px;
  background: var(--gradient-cool);
  color: #fff;
  box-shadow: 0 18px 44px rgba(60, 50, 180, 0.3);
}

.cta::before {
  content: '';
  position: absolute;
  inset: 0;
  background: radial-gradient(420px 240px at 90% 0%, rgba(255, 255, 255, 0.28), transparent 70%);
  pointer-events: none;
}

.cta > * {
  position: relative;
}

.cta h2 {
  margin: 0 0 var(--space-1);
  font-size: 24px;
}

.cta p {
  margin: 0;
  color: rgba(255, 255, 255, 0.9);
}

.cta__button {
  padding: 12px 22px;
  border-radius: var(--radius-md);
  background: #fff;
  color: #3a2f9e;
  font-weight: 700;
  text-decoration: none;
  box-shadow: 0 8px 22px rgba(20, 10, 80, 0.3);
  transition: transform 0.15s;
}

.cta__button:hover {
  transform: translateY(-2px);
}

/* ---------- Small screens ---------- */
@media (max-width: 820px) {
  .hero {
    grid-template-columns: 1fr;
    padding: 32px 22px 28px;
  }

  .hero h1 {
    font-size: 32px;
  }

  .hero__art {
    max-width: 400px;
  }

  .stats {
    margin-top: 0;
    padding: 0;
  }

  .cta {
    padding: 26px 22px;
  }
}
</style>
