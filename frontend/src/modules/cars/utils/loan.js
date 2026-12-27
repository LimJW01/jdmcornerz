// Car loan sums under the reducing balance method, the only one allowed for new car loans since the
// Hire-Purchase (Amendment) Act 2026: each month's interest is on what is still owed.

// The highest effective rate (% a year) a bank may charge on a fixed-rate car loan.
export const maxLoanRate = (years) => (years > 5 ? 16 : 17)

// In whole Ringgit: { deposit, loan, monthly, interest }.
export function loanCost(price, { depositPercent, years, rate }) {
  const deposit = Math.round((price * depositPercent) / 100)
  const loan = price - deposit
  const months = years * 12
  const monthlyRate = rate / 100 / 12
  const monthly = monthlyRate
    ? (loan * monthlyRate) / (1 - (1 + monthlyRate) ** -months)
    : loan / months
  return {
    deposit,
    loan,
    monthly: Math.round(monthly),
    interest: Math.round(monthly * months - loan),
  }
}
