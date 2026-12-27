import { computed, reactive } from 'vue'
import { loanCost, maxLoanRate } from '@/modules/cars/utils/loan'

// The down payment, years and interest rate behind every loan estimate. Shared by the whole site,
// so what someone fills in on one car also counts for the next car and on the compare page.

const terms = reactive({ depositPercent: 10, years: 7, rate: 7 })

const areTermsValid = computed(
  () =>
    terms.depositPercent !== null &&
    terms.depositPercent <= 90 &&
    typeof terms.rate === 'number' && // '' when emptied, text when it is not a number
    terms.rate >= 0 &&
    terms.rate <= maxLoanRate(terms.years),
)

export function useLoanTerms() {
  // What a car of this price costs with a loan, or null while the terms are not filled in properly.
  const estimateLoan = (price) => (price && areTermsValid.value ? loanCost(price, terms) : null)
  return { terms, estimateLoan }
}
