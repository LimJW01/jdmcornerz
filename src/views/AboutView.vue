<script setup>
import {
  BadgeCheck,
  CalendarCheck,
  CarFront,
  Cog,
  HeartHandshake,
  MapPin,
  ShieldCheck,
  Wrench,
} from 'lucide-vue-next'
import BaseButton from '@/components/common/BaseButton.vue'
import LegendCar from '@/components/layout/LegendCar.vue'
import { useAuth } from '@/composables/useAuth'

const { isLoggedIn } = useAuth()

const PROBLEMS = [
  {
    icon: Cog,
    title: 'Parts are scarce',
    text: 'Many JDM parts stopped being made years ago. Finding the right half-cut or used part means asking around in many groups.',
  },
  {
    icon: Wrench,
    title: 'Good mechanics are hard to find',
    text: 'Not every workshop knows rotaries, RB26s or old Honda B-series. Owners rely on word of mouth.',
  },
  {
    icon: CarFront,
    title: 'Buying is risky',
    text: 'Car listings are spread across many sites with little information about the seller or the car.',
  },
]

const FEATURES = [
  {
    icon: BadgeCheck,
    title: 'Verified reviews',
    text: 'Only customers who completed a booking can review a workshop.',
    color: 'var(--color-blue)',
    soft: 'var(--color-blue-soft)',
  },
  {
    icon: CalendarCheck,
    title: 'Online bookings',
    text: 'Request a service slot and get it confirmed by the workshop.',
    color: 'var(--color-purple)',
    soft: 'var(--color-purple-soft)',
  },
  {
    icon: Cog,
    title: 'Parts by chassis code',
    text: 'Search half-cuts and used parts by chassis or engine code.',
    color: 'var(--color-amber)',
    soft: 'var(--color-amber-soft)',
  },
  {
    icon: CarFront,
    title: 'Cars for sale',
    text: 'Private sellers and dealers post cars with photos and contact details.',
    color: 'var(--color-accent)',
    soft: 'var(--color-accent-soft)',
  },
  {
    icon: ShieldCheck,
    title: 'Report bad listings',
    text: 'Anyone logged in can flag a suspicious listing for us to review.',
    color: 'var(--color-teal)',
    soft: 'var(--color-teal-soft)',
  },
  {
    icon: MapPin,
    title: 'Made for Malaysia',
    text: 'Prices in RM, states and areas you know, and WhatsApp contact.',
    color: 'var(--color-success)',
    soft: 'var(--color-success-soft)',
  },
]
</script>

<template>
  <div class="about">
    <section class="about__hero">
      <div class="about__hero-copy">
        <span class="about__eyebrow"><HeartHandshake :size="15" /> Built by JDM owners</span>
        <h1>Keeping Japan's legends on Malaysian roads.</h1>
        <p>
          JDM Cornerz brings owners, trusted workshops and parts sellers together in one place, so
          that keeping an old Japanese car running is easier, safer and more fun.
        </p>
      </div>
      <div class="about__convoy" aria-hidden="true">
        <LegendCar model="supra" />
        <LegendCar model="nsx" />
      </div>
    </section>

    <section>
      <h2 class="section-title">Why we built it</h2>
      <div class="about__grid about__grid--3">
        <article v-for="item in PROBLEMS" :key="item.title" class="about-card">
          <component :is="item.icon" :size="22" class="about-card__icon" />
          <h3>{{ item.title }}</h3>
          <p>{{ item.text }}</p>
        </article>
      </div>
    </section>

    <section>
      <h2 class="section-title">What you can do here</h2>
      <div class="about__grid">
        <article
          v-for="item in FEATURES"
          :key="item.title"
          class="about-card"
          :style="{ '--tile-color': item.color, '--tile-soft': item.soft }"
        >
          <span class="about-card__badge"><component :is="item.icon" :size="20" /></span>
          <h3>{{ item.title }}</h3>
          <p>{{ item.text }}</p>
        </article>
      </div>
    </section>

    <section class="about__cta">
      <div>
        <h2>Free for everyone, while we grow.</h2>
        <p>Owners, workshops, dealers and parts sellers can all join at no cost.</p>
      </div>
      <BaseButton v-if="!isLoggedIn" to="/signup">Create a free account</BaseButton>
      <BaseButton v-else to="/workshops">Find a workshop</BaseButton>
    </section>
  </div>
</template>

<style scoped>
.about {
  display: grid;
  gap: var(--space-8);
  padding-bottom: var(--space-8);
}

.about__hero {
  position: relative;
  display: grid;
  grid-template-columns: 1.2fr 1fr;
  align-items: center;
  gap: var(--space-6);
  padding: 40px 40px 36px;
  border-radius: 24px;
  color: #fff;
  background: var(--gradient-hero);
  box-shadow: var(--shadow-card-hover);
  overflow: hidden;
  animation: fade-up 0.45s ease-out backwards;
}

.about__hero::before {
  content: '';
  position: absolute;
  inset: 0;
  background: repeating-linear-gradient(
    -12deg,
    transparent 0 26px,
    rgba(255, 255, 255, 0.06) 26px 27px
  );
  pointer-events: none;
}

.about__hero-copy {
  position: relative;
}

.about__eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 12px;
  border-radius: var(--radius-pill);
  background: rgba(255, 255, 255, 0.16);
  border: 1px solid rgba(255, 255, 255, 0.25);
  font-size: 13px;
  font-weight: 600;
}

/* the page title is white on the banner, not the usual gradient text */
.about__hero h1 {
  margin: var(--space-4) 0 var(--space-3);
  font-size: clamp(28px, 3.6vw, 40px);
  background: none;
  -webkit-text-fill-color: #fff;
  color: #fff;
}

.about__hero p {
  margin: 0;
  max-width: 520px;
  opacity: 0.92;
}

.about__convoy {
  position: relative;
  display: grid;
  gap: var(--space-2);
  --scene-car-edge: rgba(255, 255, 255, 0.6);
  --scene-beam: 0.4;
  filter: drop-shadow(0 10px 18px rgba(0, 0, 0, 0.3));
}

.about__convoy > :last-child {
  width: 86%;
  margin-left: 14%;
}

.about__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 16px;
}

.about-card {
  padding: 22px;
  border-radius: var(--radius-lg);
  border: 1px solid var(--color-border);
  background: var(--color-card);
  box-shadow: var(--shadow-card);
}

.about-card h3 {
  margin: var(--space-3) 0 6px;
  font-size: 17px;
}

.about-card p {
  margin: 0;
  color: var(--color-text-muted);
  font-size: 14px;
}

.about-card__icon {
  color: var(--color-accent);
}

.about-card__badge {
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  border-radius: 12px;
  color: var(--tile-color);
  background: var(--tile-soft);
}

.about__cta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  padding: 28px 32px;
  border-radius: 20px;
  color: #fff;
  background: var(--gradient-cool);
  box-shadow: var(--shadow-card-hover);
}

.about__cta h2 {
  margin: 0 0 4px;
  font-size: 22px;
}

.about__cta p {
  margin: 0;
  opacity: 0.9;
}

@media (max-width: 760px) {
  .about__hero {
    grid-template-columns: 1fr;
    padding: 28px 22px;
  }

  .about__convoy {
    max-width: 360px;
  }

  .about__cta {
    padding: 24px 22px;
  }
}
</style>
