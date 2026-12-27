import { supabase } from '@backend/supabaseClient'
import { saveWithPhotos } from '@backend/shared/photoService'
import { PHOTO_BUCKETS } from '@backend/shared/storageBuckets'

// "workshops(...)" also fetches the workshop each booking belongs to.
const BOOKING_COLUMNS =
  'id, workshop_id, customer_name, contact_phone, car_name, problem, preferred_date, preferred_time, ' +
  'status, proposed_date, proposed_time, workshop_note, quoted_price, created_at, ' +
  'workshops(name, area, state, contact_phone)'

// The database gives times as "10:00:00"; the site uses "10:00".
const toShortTime = (time) => (time ? time.slice(0, 5) : null)

// Convert database names (snake_case) to the names used in the rest of the site (camelCase).
function toBooking(row) {
  return {
    id: row.id,
    workshopId: row.workshop_id,
    workshop: {
      name: row.workshops.name,
      area: row.workshops.area,
      state: row.workshops.state,
      contactPhone: row.workshops.contact_phone,
    },
    customerName: row.customer_name,
    contactPhone: row.contact_phone,
    carName: row.car_name,
    problem: row.problem,
    preferredDate: row.preferred_date,
    preferredTime: toShortTime(row.preferred_time),
    status: row.status,
    proposedDate: row.proposed_date,
    proposedTime: toShortTime(row.proposed_time),
    workshopNote: row.workshop_note,
    quotedPrice: row.quoted_price, // null unless it was booked from a quote
    createdAt: row.created_at,
  }
}

// ---------- Reading ----------

// Bookings the logged-in user made as a customer.
export async function fetchMyBookings(userId) {
  const { data, error } = await supabase
    .from('bookings')
    .select(BOOKING_COLUMNS)
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data.map(toBooking)
}

// Bookings sent to one workshop, soonest first (only its manager can read them).
export async function fetchWorkshopBookings(workshopId) {
  const { data, error } = await supabase
    .from('bookings')
    .select(BOOKING_COLUMNS)
    .eq('workshop_id', workshopId)
    .order('preferred_date')
    .order('preferred_time')
  if (error) throw error
  return data.map(toBooking)
}

// The time slots already taken at a workshop on one day, e.g. ["10:00", "15:00"]
// (without saying who has them).
export async function fetchWorkshopTakenTimes(workshopId, day) {
  const { data, error } = await supabase.rpc('workshop_taken_times', {
    workshop_id: workshopId,
    day,
  })
  if (error) throw error
  return data.map(toShortTime)
}

// ---------- Creating ----------

// `quoteRequestId` and `quotedPrice` only when booking a quote: the database then takes the car and the
// job from the quote request.
export async function createBooking(booking) {
  const { error } = await supabase.from('bookings').insert({
    workshop_id: booking.workshopId,
    customer_name: booking.customerName,
    contact_phone: booking.contactPhone,
    car_name: booking.carName,
    problem: booking.problem,
    preferred_date: booking.preferredDate,
    preferred_time: booking.preferredTime,
    quote_request_id: booking.quoteRequestId,
    quoted_price: booking.quotedPrice,
  })
  if (error) throw error
}

// ---------- Changing (the database only allows the valid moves) ----------

async function updateBooking(id, changes) {
  const { data, error } = await supabase
    .from('bookings')
    .update(changes)
    .eq('id', id)
    .select(BOOKING_COLUMNS)
    .single()
  if (error) throw error
  return toBooking(data)
}

// Adds the workshop's note only when one was typed.
function withNote(note) {
  return note ? { workshop_note: note } : {}
}

// Workshop actions
export const confirmBooking = (id, note) =>
  updateBooking(id, { status: 'confirmed', ...withNote(note) })

export const declineBooking = (id, note) =>
  updateBooking(id, { status: 'declined', ...withNote(note) })

export const proposeNewTime = (id, { date, time, note }) =>
  updateBooking(id, {
    status: 'rescheduled',
    proposed_date: date,
    proposed_time: time,
    ...withNote(note),
  })

// Also writes the work down in the customer's Car Passport.
export async function completeBooking(id, managerId, { workDone, mileageKm, photos }) {
  await saveWithPhotos(PHOTO_BUCKETS.passports, managerId, photos, [], async (photoPaths) => {
    const { error } = await supabase.rpc('complete_booking', {
      booking_id: id,
      work_done: workDone,
      mileage_km: mileageKm,
      photo_paths: photoPaths,
    })
    if (error) throw error
  })
  const { data, error } = await supabase
    .from('bookings')
    .select(BOOKING_COLUMNS)
    .eq('id', id)
    .single()
  if (error) throw error
  return toBooking(data)
}

// Customer actions
export const cancelBooking = (id) => updateBooking(id, { status: 'cancelled' })

export const acceptProposedTime = (booking) =>
  updateBooking(booking.id, {
    status: 'confirmed',
    preferred_date: booking.proposedDate,
    preferred_time: booking.proposedTime,
    proposed_date: null,
    proposed_time: null,
  })
