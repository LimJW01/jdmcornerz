<script setup>
import { computed } from 'vue'
import BaseNumberInput from '@/shared/components/BaseNumberInput.vue'
import BaseSelect from '@/shared/components/BaseSelect.vue'
import { useLoanTerms } from '@/modules/cars/composables/useLoanTerms'
import { maxLoanRate } from '@/modules/cars/utils/loan'
import { LOAN_YEAR_OPTIONS } from '@/modules/cars/constants/loan'
import { t } from '@/shared/composables/useLanguage'

// The down payment, years and interest rate of a loan estimate (shared, see useLoanTerms).
const { terms } = useLoanTerms()

const maxRate = computed(() => maxLoanRate(terms.years))
const errorText = computed(() => {
  if (terms.depositPercent > 90) return t('Please enter a down payment of 90% or less.')
  if (terms.rate < 0) return t('Please enter an interest rate of 0% or more.')
  if (terms.rate > maxRate.value) {
    return t('Banks may charge at most {maxRate}% a year on a fixed-rate loan this long.', {
      maxRate: maxRate.value,
    })
  }
  return ''
})
</script>

<template>
  <div class="form-stack">
    <div class="loan-terms">
      <label>
        {{ t('Down payment') }}
        <BaseNumberInput v-model="terms.depositPercent" suffix="%" />
      </label>
      <label>
        {{ t('Pay over') }}
        <BaseSelect
          v-model="terms.years"
          :label="t('Pay over')"
          :options="LOAN_YEAR_OPTIONS"
          :allow-empty="false"
        />
      </label>
      <label>
        {{ t('Interest rate (EIR)') }}
        <span class="input-shell">
          <input v-model.number="terms.rate" type="text" inputmode="decimal" autocomplete="off" />
          <span class="input-shell__unit">{{ t('% a year') }}</span>
        </span>
      </label>
    </div>
    <p v-if="errorText" class="field-error" role="alert">{{ errorText }}</p>
  </div>
</template>

<style scoped>
.loan-terms {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: var(--space-3);
}
</style>
