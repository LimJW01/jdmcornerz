<script setup>
import { computed, ref } from 'vue'
import { CalendarCheck, CircleCheck, Heart, Phone, Warehouse, X } from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import { useAsyncData } from '@/shared/composables/useAsyncData'
import { useAuth } from '@/modules/account/composables/useAuth'
import { useGarage } from '@/modules/garage/composables/useGarage'
import { useSavedItems } from '@/modules/saved/composables/useSavedItems'
import { fetchMyBookings } from '@backend/workshops/bookingService'
import { t } from '@/shared/composables/useLanguage'

// "Get set up" on the home page for members: four first steps that tick themselves off
// as they are done. It can be hidden, and goes away by itself once every step is done.

const { user, displayName, phone } = useAuth()
const { cars } = useGarage()
const { savedCount } = useSavedItems()
const { data: bookings, loading } = useAsyncData(() => fetchMyBookings(user.value.id))

const steps = computed(() => [
  {
    icon: Warehouse,
    title: t('Add your car to My garage'),
    text: t('Get reminders for road tax, insurance and servicing.'),
    to: { name: 'garage' },
    done: cars.value.length > 0,
  },
  {
    icon: Phone,
    title: t('Save your phone number'),
    text: t('It fills in your listings and bookings for you.'),
    to: { name: 'account-settings' },
    done: phone.value !== '',
  },
  {
    icon: Heart,
    title: t('Save something you like'),
    text: t('Tap the heart on a car, part or meet to keep it.'),
    to: { name: 'car-listings' },
    done: savedCount.value > 0,
  },
  {
    icon: CalendarCheck,
    title: t('Book your first service'),
    text: t('Trusted workshops confirm your slot online.'),
    to: { name: 'workshops' },
    done: bookings.value.length > 0,
  },
])

const doneCount = computed(() => steps.value.filter((step) => step.done).length)

// Hidden for this account on this device. (Browser storage can be blocked; then it just shows.)
const STORAGE_KEY = `getting-started-hidden:${user.value.id}`
function readHidden() {
  try {
    return localStorage.getItem(STORAGE_KEY) === '1'
  } catch {
    return false
  }
}
const hidden = ref(readHidden())

function hide() {
  hidden.value = true
  try {
    localStorage.setItem(STORAGE_KEY, '1')
  } catch {
    // nothing to do: it stays hidden until the page is reloaded
  }
}

const isVisible = computed(
  () => !hidden.value && !loading.value && doneCount.value < steps.value.length,
)
</script>

<template>
  <section v-if="isVisible" class="getting-started" :aria-label="t('Get set up')">
    <div class="title-row">
      <div>
        <h2 class="getting-started__title">
          {{
            displayName
              ? t('Welcome, {name}! Get set up', { name: displayName })
              : t('Welcome! Get set up')
          }}
        </h2>
        <p class="getting-started__count">
          {{ t('{doneCount} of {count} done', { doneCount, count: steps.length }) }}
        </p>
      </div>
      <button type="button" class="getting-started__hide" :aria-label="t('Hide')" @click="hide">
        <X :size="18" />
      </button>
    </div>

    <div
      class="getting-started__bar"
      role="progressbar"
      :aria-valuenow="doneCount"
      aria-valuemin="0"
      :aria-valuemax="steps.length"
    >
      <span :style="{ width: `${(doneCount / steps.length) * 100}%` }" />
    </div>

    <ol class="getting-started__steps">
      <li
        v-for="step in steps"
        :key="step.title"
        class="getting-started__step"
        :class="{ 'getting-started__step--done': step.done }"
      >
        <span class="getting-started__icon">
          <CircleCheck v-if="step.done" :size="20" />
          <component :is="step.icon" v-else :size="20" />
        </span>
        <span>
          <strong>{{ step.title }}</strong>
          <small>{{ step.text }}</small>
        </span>
        <BaseButton v-if="!step.done" :to="step.to" variant="ghost">{{ t('Go') }}</BaseButton>
      </li>
    </ol>
  </section>
</template>

<style scoped>
.getting-started {
  display: grid;
  gap: var(--space-3);
  animation: fade-up 0.4s ease-out;
}

.getting-started__title {
  margin: 0;
  font-size: 26px;
}

.getting-started__count {
  margin: 2px 0 0;
  font-size: 14px;
  color: var(--color-text-muted);
}

.getting-started__hide {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border: 0;
  border-radius: var(--radius-sm);
  background: none;
  color: var(--color-text-muted);
  cursor: pointer;
}

.getting-started__hide:hover {
  background: var(--color-surface-alt);
}

.getting-started__bar {
  height: 2px;
  background: var(--color-surface-alt);
  overflow: hidden;
}

.getting-started__bar span {
  display: block;
  height: 100%;
  background: var(--color-action);
  transition: width 0.5s ease;
}

.getting-started__steps {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 0 var(--space-8);
  margin: 0;
  padding: 0;
  list-style: none;
}

.getting-started__step {
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: var(--space-3);
  padding: 14px 0;
  border-bottom: 1px solid var(--color-border);
}

.getting-started__step strong {
  display: block;
  font-weight: 500;
}

.getting-started__step small {
  display: block;
  font-size: 14px;
  color: var(--color-text-muted);
}

.getting-started__icon {
  color: var(--color-text-muted);
}

.getting-started__step--done {
  opacity: 0.7;
}

.getting-started__step--done strong {
  text-decoration: line-through;
}

.getting-started__step--done .getting-started__icon {
  color: var(--color-success);
}
</style>
