// Shared choices for car meets & events.

// The values match the "meet_type" column in the database.
export const MEET_TYPES = [
  { value: 'car_meet', label: 'Car meet' },
  { value: 'touge_run', label: 'Touge run' },
  { value: 'track_day', label: 'Track day' },
  { value: 'car_show', label: 'Car show' },
]

// Start times every 30 minutes: { value: '21:00', label: '9:00 pm' }.
export const MEET_START_TIMES = Array.from({ length: 48 }, (_, index) => {
  const hours = Math.floor(index / 2)
  const minutes = index % 2 === 0 ? '00' : '30'
  return {
    value: `${String(hours).padStart(2, '0')}:${minutes}`,
    label: `${hours % 12 || 12}:${minutes} ${hours < 12 ? 'am' : 'pm'}`,
  }
})

export function meetTypeLabel(value) {
  return MEET_TYPES.find((type) => type.value === value)?.label ?? value
}
