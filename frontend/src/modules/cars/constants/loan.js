// Choices for the loan estimate. Banks lend for up to 9 years.
export const LOAN_YEAR_OPTIONS = Array.from({ length: 9 }, (_, index) => ({
  value: index + 1,
  label: index === 0 ? '1 year' : `${index + 1} years`,
}))
