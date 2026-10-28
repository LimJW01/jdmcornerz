import { supabase } from '@/lib/supabase'

// "workshops(...)" also fetches the name of the workshop each booking belongs to.
const BOOKING_COLUMNS =
  'id, workshop_id, customer_name, contact_phone, car_name, problem, preferred_date, preferred_slot, ' +
  'status, proposed_date, proposed_slot, workshop_note, created_at, workshops(name, area, state)'

// Convert database names (snake_case) to the names used in the rest of the site (camelCase).
function toBooking(row) {
  return {
    id: row.id,
    workshopId: row.workshop_id,
    workshop: row.workshops,
    customerName: row.customer_name,
    contactPhone: row.contact_phone,
    carName: row.car_name,
    problem: row.problem,
    preferredDate: row.preferred_date,
    preferredSlot: row.preferred_slot,
    status: row.status,
    proposedDate: row.proposed_date,
    proposedSlot: row.proposed_slot,
    workshopNote: row.workshop_note,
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

// Bookings sent to one workshop (only its manager can read them).
export async function fetchWorkshopBookings(workshopId) {
  const { data, error } = await supabase
    .from('bookings')
    .select(BOOKING_COLUMNS)
    .eq('workshop_id', workshopId)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data.map(toBooking)
}

// ---------- Creating ----------

export async function createBooking(booking) {
  const { error } = await supabase.from('bookings').insert({
    workshop_id: booking.workshopId,
    customer_name: booking.customerName,
    contact_phone: booking.contactPhone,
    car_name: booking.carName,
    problem: booking.problem,
    preferred_date: booking.preferredDate,
    preferred_slot: booking.preferredSlot,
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

export const proposeNewTime = (id, { date, slot, note }) =>
  updateBooking(id, {
    status: 'rescheduled',
    proposed_date: date,
    proposed_slot: slot,
    ...withNote(note),
  })

export const completeBooking = (id) => updateBooking(id, { status: 'completed' })

// Customer actions
export const cancelBooking = (id) => updateBooking(id, { status: 'cancelled' })

export const acceptProposedTime = (booking) =>
  updateBooking(booking.id, {
    status: 'confirmed',
    preferred_date: booking.proposedDate,
    preferred_slot: booking.proposedSlot,
    proposed_date: null,
    proposed_slot: null,
  })
