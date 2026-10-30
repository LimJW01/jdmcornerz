import { supabase } from '@backend/supabaseClient'
import { RENTAL_CAR_COLUMNS, toRentalCar } from '@backend/rentals/rentalCarService'

// Rental requests (the rental_bookings table): a renter asks for a car at the listed price or
// with an offer, and the owner accepts or rejects. The database works out the days and the price,
// and refuses changes that are not allowed (see the create_car_rentals migration).

const BOOKING_FIELDS =
  'id, rental_car_id, user_id, renter_name, contact_phone, pickup_at, return_at, days, ' +
  'listed_total, offer_total, agreed_total, renter_note, owner_note, status, created_at'

// "rental_cars(...)" also fetches the car each request is for. "!inner" keeps only requests whose
// car matches a filter on rental_cars (used to find requests for the user's own cars).
const RENTAL_BOOKING_COLUMNS = `${BOOKING_FIELDS}, rental_cars(${RENTAL_CAR_COLUMNS})`
const RENTAL_BOOKING_COLUMNS_BY_CAR = `${BOOKING_FIELDS}, rental_cars!inner(${RENTAL_CAR_COLUMNS})`

// Convert database names (snake_case) to the names used in the rest of the site (camelCase).
function toRentalBooking(row) {
  return {
    id: row.id,
    rentalCarId: row.rental_car_id,
    car: row.rental_cars ? toRentalCar(row.rental_cars) : null,
    userId: row.user_id,
    renterName: row.renter_name,
    contactPhone: row.contact_phone,
    pickupAt: row.pickup_at,
    returnAt: row.return_at,
    days: row.days,
    listedTotal: row.listed_total,
    offerTotal: row.offer_total,
    agreedTotal: row.agreed_total,
    renterNote: row.renter_note,
    ownerNote: row.owner_note,
    status: row.status,
    createdAt: row.created_at,
  }
}

// ---------- Reading ----------

// The rentals the user asked for, as a renter ("My trips"), soonest pick-up first.
export async function fetchMyRentalTrips(userId) {
  const { data, error } = await supabase
    .from('rental_bookings')
    .select(RENTAL_BOOKING_COLUMNS)
    .eq('user_id', userId)
    .order('pickup_at', { ascending: true })
  if (error) throw error
  return data.map(toRentalBooking)
}

// Requests other people sent for the user's own cars, soonest pick-up first.
export async function fetchRentalRequests(userId) {
  const { data, error } = await supabase
    .from('rental_bookings')
    .select(RENTAL_BOOKING_COLUMNS_BY_CAR)
    .eq('rental_cars.user_id', userId)
    .order('pickup_at', { ascending: true })
  if (error) throw error
  return data.map(toRentalBooking)
}

// ---------- Creating and changing ----------

// `offerTotal`: the renter's price for the whole rental, or null for the listed price.
export async function createRentalBooking(fields) {
  const { error } = await supabase.from('rental_bookings').insert({
    rental_car_id: fields.rentalCarId,
    renter_name: fields.renterName,
    contact_phone: fields.contactPhone,
    pickup_at: fields.pickupAt,
    return_at: fields.returnAt,
    offer_total: fields.offerTotal,
    renter_note: fields.renterNote,
  })
  if (error) throw error
}

async function updateRentalBooking(id, changes) {
  const { data, error } = await supabase
    .from('rental_bookings')
    .update(changes)
    .eq('id', id)
    .select(RENTAL_BOOKING_COLUMNS)
    .single()
  if (error) throw error
  return toRentalBooking(data)
}

// Owner decisions, with an optional message to the renter.
export const acceptRentalBooking = (id, note) =>
  updateRentalBooking(id, { status: 'accepted', owner_note: note })

export const rejectRentalBooking = (id, note) =>
  updateRentalBooking(id, { status: 'rejected', owner_note: note })

// Renter: cancel a request or an accepted rental before the pick-up time.
export const cancelRentalBooking = (id) => updateRentalBooking(id, { status: 'cancelled' })
