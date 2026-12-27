// A Car Passport in numbers: { confirmed, workshops, latestMileageKm }. The entries are newest first.
export function summarizePassport({ entries }) {
  const confirmed = entries.filter((entry) => entry.isConfirmed)
  return {
    confirmed: confirmed.length,
    workshops: new Set(confirmed.map((entry) => entry.workshopName)).size,
    latestMileageKm: entries.find((entry) => entry.mileageKm !== null)?.mileageKm ?? null,
  }
}
