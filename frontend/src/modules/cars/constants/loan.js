import { t } from '@/shared/composables/useLanguage'

// Choices for the loan estimate. Banks lend for up to 9 years.
export const LOAN_YEAR_OPTIONS = Array.from({ length: 9 }, (_, index) => ({
  value: index + 1,
  get label() {
    return index === 0 ? t('1 year') : t('{count} years', { count: index + 1 })
  },
}))
