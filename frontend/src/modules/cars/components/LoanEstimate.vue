<script setup>
import { computed, ref } from 'vue'
import BaseNumberInput from '@/shared/components/BaseNumberInput.vue'
import LoanTermsFields from '@/modules/cars/components/LoanTermsFields.vue'
import { useLoanTerms } from '@/modules/cars/composables/useLoanTerms'
import { formatPrice } from '@/shared/utils/format'
import { t } from '@/shared/composables/useLanguage'

// What a car costs a month with a bank loan. Only a sum: nothing is sent or applied for.
const props = defineProps({
  price: { type: Number, default: null }, // the car's price; without it, a price field is shown
})

const { estimateLoan } = useLoanTerms()

const typedPrice = ref(null)
const estimate = computed(() => estimateLoan(props.price ?? typedPrice.value))
</script>

<template>
  <section id="loan" class="loan">
    <h2>{{ t('Monthly loan estimate') }}</h2>
    <form class="form-stack" @submit.prevent>
      <label v-if="price === null">
        {{ t('Car price') }}
        <BaseNumberInput v-model="typedPrice" prefix="RM" placeholder="85,000" />
      </label>
      <LoanTermsFields />
    </form>

    <div class="loan__result" aria-live="polite">
      <template v-if="estimate">
        <p class="loan__monthly">
          <span class="price price--large">{{ formatPrice(estimate.monthly) }}</span>
          {{ t('a month') }}
        </p>
        <dl class="spec-list">
          <dt>{{ t('Down payment') }}</dt>
          <dd>{{ formatPrice(estimate.deposit) }}</dd>
          <dt>{{ t('You borrow') }}</dt>
          <dd>{{ formatPrice(estimate.loan) }}</dd>
          <dt>{{ t('Total interest') }}</dt>
          <dd>{{ formatPrice(estimate.interest) }}</dd>
        </dl>
      </template>
      <p v-else class="form-hint">{{ t('Fill in every box to see the monthly payment.') }}</p>
    </div>

    <p class="form-hint">
      {{
        t(
          'An estimate, not an offer. Ask the bank for its effective interest rate (EIR). A flat rate looks lower for the same loan: 3% flat over 9 years is about 5.5% EIR. Many banks lend less, for fewer years or not at all on older cars, so check before you pay a deposit.',
        )
      }}
    </p>
  </section>
</template>

<style scoped>
.loan {
  scroll-margin-top: 96px;
}

.loan__result {
  margin: var(--space-4) 0;
}

.loan__monthly {
  margin: 0 0 var(--space-3);
}
</style>
