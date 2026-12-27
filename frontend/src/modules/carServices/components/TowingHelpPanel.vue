<script setup>
import { computed, ref } from 'vue'
import { ArrowRight, BadgeCheck, Phone, TriangleAlert } from 'lucide-vue-next'
import LegendCar from '@/shared/art/LegendCar.vue'
import BaseButton from '@/shared/components/BaseButton.vue'
import { INSURED_TOW_STEPS } from '@/modules/carServices/constants/carServices'
import { formatPrice } from '@/shared/utils/format'
import { toTelLink } from '@/shared/utils/phone'
import { t } from '@/shared/composables/useLanguage'
import TranslatedText from '@/shared/components/TranslatedText.vue'

// The "Broken down?" panel at the top of the Services page: a car at night with its hazard lights
// flashing, and two ways to get a tow:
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
    get label() {
      return t('Covered by my insurance')
    },
    get hint() {
      return t('Free within your policy limit')
    },
  },
  {
    value: 'self',
    get label() {
      return t("I'll pay myself")
    },
    get hint() {
      return t('Call a tow truck directly')
    },
  },
]
const SHOWN_VENDORS = 3

const choice = ref('insurance')
const quickVendors = computed(() => props.vendors.slice(0, SHOWN_VENDORS))
</script>

<template>
  <section class="towing-help car-studio" data-theme="dark" aria-labelledby="towing-help-title">
    <LegendCar model="gtr" class="towing-help__car" />

    <div class="towing-help__main">
      <div>
        <h2 id="towing-help-title">{{ t('Broken down or in an accident?') }}</h2>
        <p>{{ t('Get a tow truck to you. First choose how it is paid.') }}</p>
      </div>

      <div class="towing-help__choices" role="tablist">
        <button
          v-for="option in CHOICES"
          :key="option.value"
          type="button"
          role="tab"
          class="choice-card"
          :class="{ 'choice-card--on': choice === option.value }"
          :aria-selected="choice === option.value"
          @click="choice = option.value"
        >
          <span>
            <strong>{{ option.label }}</strong>
            <small>{{ option.hint }}</small>
          </span>
        </button>
      </div>

      <!-- Covered by insurance: what to do, in order -->
      <template v-if="choice === 'insurance'">
        <ol class="towing-help__steps">
          <li v-for="(step, index) in INSURED_TOW_STEPS" :key="index">
            <span>{{ index + 1 }}</span> {{ t(step) }}
          </li>
        </ol>
        <p>
          <TranslatedText
            :text="
              t(
                'Cannot reach your insurer? Book one of our towing vendors and choose {choice}; they handle the claim with your insurer.',
              )
            "
          >
            <template #choice
              ><strong>{{ t('Covered by my insurance') }}</strong></template
            >
          </TranslatedText>
        </p>
      </template>

      <!-- Paying yourself: call or book a towing vendor right away -->
      <template v-else>
        <ul v-if="quickVendors.length" class="towing-help__vendors">
          <li v-for="vendor in quickVendors" :key="vendor.id">
            <span>
              <strong>
                {{ vendor.name }}
                <BadgeCheck v-if="vendor.verified" :size="15" :aria-label="t('Verified')" />
              </strong>
              <small>
                {{ vendor.area }}, {{ t(vendor.state) }}
                <template v-if="vendor.priceFrom">
                  · {{ t('from {price}', { price: formatPrice(vendor.priceFrom) }) }}
                </template>
                <template v-if="vendor.turnaround"> · {{ vendor.turnaround }}</template>
              </small>
            </span>
            <BaseButton :href="toTelLink(vendor.contactPhone)">
              <Phone :size="15" /> {{ t('Call now') }}
            </BaseButton>
            <BaseButton
              :to="{ name: 'service-vendor-detail', params: { id: vendor.id } }"
              variant="ghost"
            >
              {{ t('Book') }}
            </BaseButton>
          </li>
        </ul>
        <p v-else>{{ t('No towing vendors listed yet in your area.') }}</p>
      </template>

      <button
        v-if="vendors.length"
        type="button"
        class="towing-help__link"
        @click="emit('show-towing')"
      >
        {{ t('See all towing vendors') }} <ArrowRight :size="15" />
      </button>

      <p class="towing-help__safety">
        <TriangleAlert :size="15" />
        {{
          t(
            'Stay safe: hazard lights on, warning triangle behind the car, and wait behind the barrier, not in the car.',
          )
        }}
      </p>
    </div>
  </section>
</template>

<style scoped>
.towing-help {
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
  align-items: center;
  gap: var(--space-6) clamp(var(--space-6), 5vw, 72px);
  margin-block: var(--space-6);
  padding: clamp(20px, 4vw, 48px);
}

.towing-help__main {
  display: grid;
  gap: var(--space-4);
}

.towing-help__car {
  order: 1;
  width: 100%;
}

.towing-help h2 {
  margin: 0 0 var(--space-1);
  font-size: clamp(22px, 2.6vw, 32px);
}

.towing-help p {
  margin: 0;
  color: var(--color-text-muted);
}

.towing-help p strong {
  color: var(--color-text);
  font-weight: 500;
}

.towing-help__choices {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
  gap: var(--space-2);
}

.towing-help .choice-card {
  background: none;
}

/* ---------- What to do, or whom to call ---------- */
.towing-help__steps,
.towing-help__vendors {
  display: grid;
  margin: 0;
  padding: 0;
  list-style: none;
}

.towing-help__steps li,
.towing-help__vendors li {
  display: flex;
  gap: var(--space-3);
  padding: 10px 0;
  border-bottom: 1px solid var(--color-border);
}

.towing-help__steps span {
  flex-shrink: 0;
  width: 22px;
  color: var(--color-led);
  font-family: var(--font-display);
  font-size: 15px;
}

.towing-help__vendors li {
  flex-wrap: wrap;
  align-items: center;
}

.towing-help__vendors span {
  flex: 1 1 180px;
}

.towing-help__vendors small {
  display: block;
  color: var(--color-text-muted);
  font-size: 13px;
}

.towing-help__link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  width: fit-content;
  padding: 0;
  border: 0;
  background: none;
  color: var(--color-text);
  font-family: inherit;
  font-size: 15px;
  text-decoration: underline;
  text-underline-offset: 4px;
  cursor: pointer;
}

.towing-help .towing-help__safety {
  display: flex;
  gap: 8px;
  font-size: 13px;
}

.towing-help__safety svg {
  margin-top: 3px;
}

@media (max-width: 860px) {
  .towing-help {
    grid-template-columns: minmax(0, 1fr);
  }

  .towing-help__car {
    order: 0;
    max-width: 440px;
  }
}
</style>
