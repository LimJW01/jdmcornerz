<script setup>
import LegendCar from '@/shared/art/LegendCar.vue'
import { LEGEND_CARS } from '@/shared/art/legendCars'
import PartRender from '@/shared/art/PartRender.vue'
import CallToAction from '@/modules/site/components/CallToAction.vue'
import { useAuth } from '@/modules/account/composables/useAuth'
import { t } from '@/shared/composables/useLanguage'
import TranslatedText from '@/shared/components/TranslatedText.vue'

// The About page: why JDM Cornerz exists and what you can do on it.

const { isLoggedIn } = useAuth()

const PROBLEMS = [
  {
    part: 'half-cut',
    get title() {
      return t('Parts are scarce')
    },
    get text() {
      return t(
        'Many JDM parts stopped being made years ago. Finding the right half-cut or used part means asking around in many groups.',
      )
    },
  },
  {
    part: 'lift',
    get title() {
      return t('Good mechanics are hard to find')
    },
    get text() {
      return t(
        'Not every workshop knows rotaries, RB26s or old Honda B-series. Owners rely on word of mouth.',
      )
    },
  },
  {
    part: 'inspection',
    get title() {
      return t('Buying is risky')
    },
    get text() {
      return t(
        'Car listings are spread across many sites with little information about the seller or the car.',
      )
    },
  },
]

const FEATURES = [
  {
    get title() {
      return t('Verified reviews')
    },
    get text() {
      return t('Only people who really booked or bought something can review it.')
    },
  },
  {
    get title() {
      return t('Online bookings')
    },
    get text() {
      return t('Request a service slot and get it confirmed by the workshop.')
    },
  },
  {
    get title() {
      return t('Parts by chassis code')
    },
    get text() {
      return t('Search half-cuts and used parts by chassis or engine code.')
    },
  },
  {
    get title() {
      return t('Part alerts')
    },
    get text() {
      return t('Tell us your chassis code and get a notification when a matching part is posted.')
    },
  },
  {
    get title() {
      return t('Cars for sale')
    },
    get text() {
      return t('Private sellers and dealers post cars with photos and contact details.')
    },
  },
  {
    get title() {
      return t('Find my car')
    },
    get text() {
      return t('Say which car you want and get a notification when a match is posted.')
    },
  },
  {
    get title() {
      return t('Car rentals')
    },
    get text() {
      return t('Licensed car rental companies. You book with them directly.')
    },
  },
  {
    get title() {
      return t('Car services')
    },
    get text() {
      return t('Towing, road tax, insurance, inspections and JPJ runners in one place.')
    },
  },
  {
    get title() {
      return t('Meets & events')
    },
    get text() {
      return t('Find car meets, touge runs, track days and shows, then tap “I’m going”.')
    },
  },
  {
    get title() {
      return t('Garage reminders')
    },
    get text() {
      return t('Keep a service log for each car, and see when road tax and insurance are due.')
    },
  },
  {
    get title() {
      return t('Save for later')
    },
    get text() {
      return t('Put a heart on cars, parts and meets to find them again on your Saved page.')
    },
  },
  {
    get title() {
      return t('Report bad listings')
    },
    get text() {
      return t('Anyone logged in can flag a suspicious listing for us to review.')
    },
  },
  {
    get title() {
      return t('Made for Malaysia')
    },
    get text() {
      return t('Prices in RM, states and areas you know, and WhatsApp contact.')
    },
  },
]
</script>

<template>
  <div class="about">
    <header class="about__intro">
      <h1>{{ t("Keeping Japan's legends on Malaysian roads.") }}</h1>
      <p>
        {{
          t(
            'JDM Cornerz brings owners, trusted workshops and parts sellers together in one place, so that keeping an old Japanese car running is easier, safer and more fun.',
          )
        }}
      </p>
    </header>

    <!-- our four signature cars, with the credits for the photos they were traced from -->
    <ul class="about__studio car-studio" data-theme="dark">
      <li v-for="(car, model) in LEGEND_CARS" :key="model">
        <LegendCar :model="model" />
        <strong>{{ car.name }}</strong>
        <small>
          {{ car.chassis[0] }} ·
          <TranslatedText :text="t('Drawn from a photo by {photographer}')">
            <template #photographer
              ><a :href="car.credit.href" target="_blank" rel="noopener">{{
                car.credit.by
              }}</a></template
            > </TranslatedText
          >, {{ car.credit.licence }}
        </small>
      </li>
    </ul>

    <section>
      <h2>{{ t('Why we built it') }}</h2>
      <div class="about__problems">
        <article v-for="item in PROBLEMS" :key="item.title">
          <PartRender :name="item.part" />
          <h3>{{ item.title }}</h3>
          <p>{{ item.text }}</p>
        </article>
      </div>
    </section>

    <section>
      <h2>{{ t('What you can do here') }}</h2>
      <dl class="about__features">
        <div v-for="item in FEATURES" :key="item.title">
          <dt>{{ item.title }}</dt>
          <dd>{{ item.text }}</dd>
        </div>
      </dl>
    </section>

    <CallToAction
      :title="t('Free for everyone, while we grow.')"
      :text="t('Owners, workshops, dealers and parts sellers can all join at no cost.')"
      :to="{ name: isLoggedIn ? 'workshops' : 'signup' }"
      :label="isLoggedIn ? t('Find a workshop') : t('Create a free account')"
    />
  </div>
</template>

<style scoped>
.about {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-section);
}

.about h2 {
  margin: 0 0 var(--space-6);
  font-size: 26px;
}

.about p {
  margin: 0;
  color: var(--color-text-muted);
}

.about__intro {
  display: grid;
  grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr);
  align-items: end;
  gap: var(--space-6) clamp(var(--space-6), 5vw, 80px);
}

.about__intro h1 {
  margin: 0;
  font-size: clamp(27px, 3.8vw, 52px);
  line-height: 1.2;
}

.about__intro p {
  font-size: 18px;
}

.about__studio {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: clamp(var(--space-6), 4vw, 56px);
  margin: calc(var(--space-section) / -2) 0 0;
  padding: clamp(24px, 4vw, 64px);
  list-style: none;
}

.about__studio .legend-car {
  aspect-ratio: 1.82;
  margin-bottom: var(--space-3);
}

.about__studio strong {
  display: block;
  font-weight: 500;
}

.about__studio small {
  color: var(--color-text-muted);
  font-size: 13px;
}

.about__problems {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: var(--space-8) clamp(var(--space-6), 4vw, 64px);
}

.about__problems .part-render {
  width: 150px;
}

.about__problems h3 {
  margin: var(--space-4) 0 var(--space-2);
  font-size: 20px;
}

.about__features {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  column-gap: clamp(var(--space-6), 4vw, 64px);
  margin: 0;
}

.about__features div {
  padding: var(--space-4) 0 var(--space-6);
  border-top: 1px solid var(--color-border);
}

.about__features dt {
  margin-bottom: 4px;
  font-size: 17px;
  font-weight: 500;
}

.about__features dd {
  margin: 0;
  color: var(--color-text-muted);
}

@media (max-width: 760px) {
  .about__intro {
    grid-template-columns: minmax(0, 1fr);
  }

  .about__studio {
    grid-template-columns: minmax(0, 1fr);
  }

  .about__problems article {
    display: grid;
    grid-template-columns: 84px minmax(0, 1fr);
    column-gap: var(--space-4);
  }

  .about__problems .part-render {
    grid-row: 1 / 3;
    width: auto;
  }

  .about__problems h3 {
    margin: 0 0 4px;
  }
}
</style>
