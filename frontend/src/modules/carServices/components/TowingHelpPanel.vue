<script setup>
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import {
  ArrowRight,
  BadgeCheck,
  Phone,
  ShieldCheck,
  TriangleAlert,
  Truck,
  Wallet,
} from 'lucide-vue-next'
import { INSURED_TOW_STEPS } from '@/modules/carServices/constants/carServices'
import { formatPrice } from '@/shared/utils/format'
import { toTelLink } from '@/shared/utils/phone'

// The "Broken down?" panel at the top of the Services page. Two ways to get a tow:
//   insurance  the steps for a tow covered by the member's policy
//   self       towing vendors to call straight away, or book
// "show-towing" asks the page to list only towing vendors.
const props = defineProps({
  vendors: { type: Array, required: true }, // towing vendors
})

const emit = defineEmits(['show-towing'])

const CHOICES = [
  {
    value: 'insurance',
    label: 'Covered by my insurance',
    hint: 'Free within your policy limit',
    icon: ShieldCheck,
  },
  { value: 'self', label: "I'll pay myself", hint: 'Call a tow truck directly', icon: Wallet },
]
const SHOWN_VENDORS = 3

const choice = ref('insurance')
const quickVendors = computed(() => props.vendors.slice(0, SHOWN_VENDORS))
</script>

<template>
  <section class="towing-help" aria-labelledby="towing-help-title">
    <div class="towing-help__head">
      <span class="towing-help__beacon" aria-hidden="true"><Truck :size="26" /></span>
      <div>
        <h2 id="towing-help-title">Broken down or in an accident?</h2>
        <p>Get a tow truck to you. First choose how it is paid.</p>
      </div>
    </div>

    <div class="towing-help__choices" role="tablist">
      <button
        v-for="option in CHOICES"
        :key="option.value"
        type="button"
        role="tab"
        class="towing-help__choice"
        :class="{ 'towing-help__choice--on': choice === option.value }"
        :aria-selected="choice === option.value"
        @click="choice = option.value"
      >
        <component :is="option.icon" :size="22" />
        <span>
          <strong>{{ option.label }}</strong>
          <small>{{ option.hint }}</small>
        </span>
      </button>
    </div>

    <!-- Covered by insurance: what to do, in order -->
    <div v-if="choice === 'insurance'" class="towing-help__body">
      <ol class="towing-help__steps">
        <li v-for="(step, index) in INSURED_TOW_STEPS" :key="index">
          <span class="towing-help__step">{{ index + 1 }}</span>
          {{ step }}
        </li>
      </ol>
      <p class="towing-help__aside">
        Cannot reach your insurer? Book one of our towing vendors and choose
        <strong>Covered by my insurance</strong>; they handle the claim with your insurer.
        <button type="button" class="towing-help__link" @click="emit('show-towing')">
          See towing vendors <ArrowRight :size="14" />
        </button>
      </p>
    </div>

    <!-- Paying yourself: call or book a towing vendor right away -->
    <div v-else class="towing-help__body">
      <ul v-if="quickVendors.length" class="towing-help__vendors">
        <li v-for="vendor in quickVendors" :key="vendor.id">
          <span class="towing-help__vendor">
            <strong>
              {{ vendor.name }}
              <BadgeCheck v-if="vendor.verified" :size="15" aria-label="Verified" />
            </strong>
            <small>
              {{ vendor.area }}, {{ vendor.state }}
              <template v-if="vendor.priceFrom">
                · from {{ formatPrice(vendor.priceFrom) }}
              </template>
              <template v-if="vendor.turnaround"> · {{ vendor.turnaround }}</template>
            </small>
          </span>
          <a :href="toTelLink(vendor.contactPhone)" class="towing-help__call">
            <Phone :size="15" /> Call now
          </a>
          <RouterLink
            :to="{ name: 'car-service-vendor', params: { id: vendor.id } }"
            class="towing-help__book"
          >
            Book
          </RouterLink>
        </li>
      </ul>
      <p v-else class="towing-help__aside">No towing vendors listed yet in your area.</p>
      <button
        v-if="vendors.length > SHOWN_VENDORS"
        type="button"
        class="towing-help__link"
        @click="emit('show-towing')"
      >
        All {{ vendors.length }} towing vendors <ArrowRight :size="14" />
      </button>
    </div>

    <p class="towing-help__safety">
      <TriangleAlert :size="15" /> Stay safe: hazard lights on, warning triangle behind the car, and
      wait behind the barrier, not in the car.
    </p>
  </section>
</template>

<style scoped>
/* A deep red emergency panel with a soft glow, in both light and dark mode. */
.towing-help {
  position: relative;
  display: grid;
  gap: var(--space-4);
  margin-bottom: var(--space-6);
  padding: 22px;
  overflow: clip; /* clip, not hidden: the glow sticks out and must never scroll the panel */
  border-radius: var(--radius-lg);
  background: var(--gradient-hero);
  box-shadow: var(--shadow-glow);
  color: #fff;
}

.towing-help::after {
  content: '';
  position: absolute;
  top: -80px;
  right: -60px;
  width: 260px;
  height: 260px;
  border-radius: 50%;
  background: radial-gradient(circle, rgb(255 255 255 / 0.18), transparent 70%);
  pointer-events: none;
}

.towing-help__head {
  display: flex;
  align-items: center;
  gap: var(--space-4);
}

.towing-help__head h2 {
  margin: 0;
  font-size: 22px;
  color: #fff;
}

.towing-help__head p {
  margin: 2px 0 0;
  opacity: 0.9;
}

/* The tow truck icon pulses like a warning beacon */
.towing-help__beacon {
  position: relative;
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 54px;
  height: 54px;
  border-radius: 50%;
  background: #fff;
  color: var(--color-accent);
}

.towing-help__beacon::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 50%;
  box-shadow: 0 0 0 0 rgb(255 255 255 / 0.6);
  animation: towing-beacon 1.8s ease-out infinite;
}

@keyframes towing-beacon {
  to {
    box-shadow: 0 0 0 16px rgb(255 255 255 / 0);
  }
}

/* ---------- The two ways to pay ---------- */
.towing-help__choices {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: var(--space-3);
}

.towing-help__choice {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: 14px 16px;
  border: 1.5px solid rgb(255 255 255 / 0.35);
  border-radius: var(--radius-md);
  background: rgb(255 255 255 / 0.1);
  color: #fff;
  font-family: inherit;
  text-align: left;
  cursor: pointer;
  transition:
    background 0.2s,
    transform 0.2s;
}

.towing-help__choice:hover {
  transform: translateY(-2px);
  background: rgb(255 255 255 / 0.18);
}

.towing-help__choice span {
  display: grid;
}

.towing-help__choice strong {
  font-size: 15px;
}

.towing-help__choice small {
  font-size: 13px;
  opacity: 0.85;
}

.towing-help__choice--on {
  border-color: #fff;
  background: #fff;
  color: var(--color-accent);
}

.towing-help__choice--on small {
  color: var(--color-text-muted);
  opacity: 1;
}

/* ---------- Details ---------- */
.towing-help__body {
  display: grid;
  gap: var(--space-3);
  padding: 16px;
  border-radius: var(--radius-md);
  background: rgb(0 0 0 / 0.18);
}

.towing-help__steps {
  display: grid;
  gap: 10px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.towing-help__steps li {
  display: flex;
  align-items: flex-start;
  gap: var(--space-3);
}

.towing-help__step {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: #fff;
  color: var(--color-accent);
  font-weight: 800;
}

.towing-help__aside {
  margin: 0;
  font-size: 14px;
  opacity: 0.95;
}

.towing-help__link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-left: 4px;
  padding: 0;
  border: 0;
  background: none;
  color: #fff;
  font-family: inherit;
  font-size: 14px;
  font-weight: 700;
  text-decoration: underline;
  cursor: pointer;
}

.towing-help__vendors {
  display: grid;
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.towing-help__vendors li {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2) var(--space-3);
  padding: 10px 12px;
  border-radius: var(--radius-md);
  background: rgb(255 255 255 / 0.12);
}

.towing-help__vendor {
  display: grid;
  flex: 1;
  min-width: 180px;
}

.towing-help__vendor strong {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.towing-help__vendor small {
  font-size: 13px;
  opacity: 0.85;
}

.towing-help__call,
.towing-help__book {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  border-radius: var(--radius-pill);
  font-size: 14px;
  font-weight: 700;
  text-decoration: none;
}

.towing-help__call {
  background: #fff;
  color: var(--color-accent);
}

.towing-help__book {
  border: 1.5px solid rgb(255 255 255 / 0.7);
  color: #fff;
}

.towing-help__safety {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin: 0;
  font-size: 13px;
  opacity: 0.9;
}

.towing-help__safety svg {
  flex-shrink: 0;
  margin-top: 2px;
}

@media (prefers-reduced-motion: reduce) {
  .towing-help__beacon::before {
    animation: none;
  }
}
</style>
