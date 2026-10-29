// Shared choices for car meets & events.

// The values match the "meet_type" column in the database.
export const MEET_TYPES = [
  { value: 'car_meet', label: 'Car meet' },
  { value: 'touge_run', label: 'Touge run' },
  { value: 'track_day', label: 'Track day' },
  { value: 'car_show', label: 'Car show' },
]

export function meetTypeLabel(value) {
  return MEET_TYPES.find((type) => type.value === value)?.label ?? value
}
