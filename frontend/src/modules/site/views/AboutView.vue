<script setup>
import {
  BadgeCheck,
  BellPlus,
  BellRing,
  CalendarCheck,
  CalendarDays,
  CarFront,
  ClipboardCheck,
  Cog,
  Heart,
  HeartHandshake,
  KeyRound,
  MapPin,
  ShieldCheck,
  Wrench,
} from 'lucide-vue-next'
import CallToAction from '@/shared/components/CallToAction.vue'
import LegendCar from '@/shared/art/LegendCar.vue'
import { useAuth } from '@/modules/account/composables/useAuth'

// The About page: why JDM Cornerz exists and what you can do on it.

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
    text: 'Only people who really booked, rented or bought something can review it.',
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
    icon: BellPlus,
    title: 'Part alerts',
    text: 'Tell us your chassis code and get a notification when a matching part is posted.',
    color: 'var(--color-teal)',
    soft: 'var(--color-teal-soft)',
  },
  {
    icon: CarFront,
    title: 'Cars for sale',
    text: 'Private sellers and dealers post cars with photos and contact details.',
    color: 'var(--color-accent)',
    soft: 'var(--color-accent-soft)',
  },
  {
    icon: KeyRound,
    title: 'Car rentals',
    text: 'Rent a JDM car from its owner, or earn from yours. Offers welcome.',
    color: 'var(--color-success)',
    soft: 'var(--color-success-soft)',
  },
  {
    icon: ClipboardCheck,
    title: 'Car services',
    text: 'Towing, road tax, insurance, inspections and JPJ runners in one place.',
    color: 'var(--color-blue)',
    soft: 'var(--color-blue-soft)',
  },
  {
    icon: CalendarDays,
    title: 'Meets & events',
    text: 'Find car meets, touge runs, track days and shows, then tap “I’m going”.',
    color: 'var(--color-purple)',
    soft: 'var(--color-purple-soft)',
  },
  {
    icon: BellRing,
    title: 'Garage reminders',
    text: 'Keep a service log for each car, and see when road tax and insurance are due.',
    color: 'var(--color-blue)',
    soft: 'var(--color-blue-soft)',
  },
  {
    icon: Heart,
    title: 'Save for later',
    text: 'Put a heart on cars, parts and meets to find them again on your Saved page.',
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
    <section class="about__hero brand-banner speed-lines">
      <div class="about__hero-copy">
        <span class="eyebrow"><HeartHandshake :size="15" /> Built by JDM owners</span>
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
      <div class="about__grid">
        <article
          v-for="item in PROBLEMS"
          :key="item.title"
          class="about-card glass-card panel lift-on-hover"
        >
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
          class="about-card glass-card panel lift-on-hover"
          :style="{ '--tile-color': item.color, '--tile-soft': item.soft }"
        >
          <span class="about-card__badge"><component :is="item.icon" :size="20" /></span>
          <h3>{{ item.title }}</h3>
          <p>{{ item.text }}</p>
        </article>
      </div>
    </section>

    <CallToAction
      title="Free for everyone, while we grow."
      text="Owners, workshops, dealers and parts sellers can all join at no cost."
      :to="{ name: isLoggedIn ? 'workshops' : 'signup' }"
      :label="isLoggedIn ? 'Find a workshop' : 'Create a free account'"
    />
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
  box-shadow: var(--shadow-card-hover);
  animation: fade-up 0.45s ease-out backwards;
}

.about__hero-copy {
  position: relative;
}

.about__hero h1 {
  margin: var(--space-4) 0 var(--space-3);
  font-size: clamp(28px, 3.6vw, 40px);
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

@media (max-width: 760px) {
  .about__hero {
    grid-template-columns: 1fr;
    padding: 28px 22px;
  }

  .about__convoy {
    max-width: 360px;
  }
}
</style>
