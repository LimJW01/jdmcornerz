import { supabase } from '@backend/supabaseClient'
import { attachListedBy } from '@backend/reviews/memberProfileService'
import { PHOTO_BUCKETS } from '@backend/shared/storageBuckets'
import { removePhotos, saveWithPhotos } from '@backend/shared/photoService'

// Cars offered for rent (the rental_cars table). Their photos share the car-photos bucket with
// cars for sale. Rental requests are in rentalBookingService.js.

export const RENTAL_CAR_COLUMNS =
  'id, user_id, owner_name, contact_phone, title, brand, model, chassis, year, transmission, ' +
  'seats, state, pickup_area, daily_rate, deposit, min_days, daily_km_limit, description, ' +
  'photo_paths, is_available, rating, review_count, created_at'

// Convert database names (snake_case) to the names used in the rest of the site (camelCase).
export function toRentalCar(row) {
  return {
    id: row.id,
    userId: row.user_id,
    ownerName: row.owner_name,
    contactPhone: row.contact_phone,
    title: row.title,
    brand: row.brand,
    model: row.model,
    chassis: row.chassis,
    year: row.year,
    transmission: row.transmission,
    seats: row.seats,
    state: row.state,
    pickupArea: row.pickup_area,
    dailyRate: row.daily_rate,
    deposit: row.deposit,
    minDays: row.min_days,
    dailyKmLimit: row.daily_km_limit,
    description: row.description,
    photoPaths: row.photo_paths,
    isAvailable: row.is_available,
    rating: row.rating,
    reviewCount: row.review_count,
    createdAt: row.created_at,
  }
}

// The fields an owner can type in (the same list is used for creating and editing).
function toEditableColumns(fields) {
  return {
    owner_name: fields.ownerName,
    contact_phone: fields.contactPhone,
    title: fields.title,
    brand: fields.brand,
    model: fields.model,
    chassis: fields.chassis,
    year: fields.year,
    transmission: fields.transmission,
    seats: fields.seats,
    state: fields.state,
    pickup_area: fields.pickupArea,
    daily_rate: fields.dailyRate,
    deposit: fields.deposit ?? 0,
    min_days: fields.minDays,
    daily_km_limit: fields.dailyKmLimit,
    description: fields.description,
  }
}

// ---------- Reading ----------

// Cars everyone can rent right now (paused cars are left out).
export async function fetchRentalCars() {
  const { data, error } = await supabase
    .from('rental_cars')
    .select(RENTAL_CAR_COLUMNS)
    .eq('is_available', true)
    .order('created_at', { ascending: false })
  if (error) throw error
  return attachListedBy(data.map(toRentalCar), (car) => car.userId)
}

export async function fetchRentalCarById(id) {
  const { data, error } = await supabase
    .from('rental_cars')
    .select(RENTAL_CAR_COLUMNS)
    .eq('id', id)
    .maybeSingle()
  if (error) throw error
  if (!data) return null
  const [car] = await attachListedBy([toRentalCar(data)], (item) => item.userId)
  return car
}

// Every car the user offers for rent, including paused ones.
export async function fetchMyRentalCars(userId) {
  const { data, error } = await supabase
    .from('rental_cars')
    .select(RENTAL_CAR_COLUMNS)
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data.map(toRentalCar)
}

// When the car is already booked: [{ pickupAt, returnAt }], soonest first, without who booked it.
export async function fetchRentalCarBookedTimes(id) {
  const { data, error } = await supabase.rpc('rental_car_booked_times', { car_id: id })
  if (error) throw error
  return data.map((row) => ({ pickupAt: row.pickup_at, returnAt: row.return_at }))
}

// ---------- Creating, changing, removing ----------

// `photos`: the photos in order, see saveWithPhotos in photoService.js. Returns the new id.
export function createRentalCar(userId, fields, photos) {
  return saveWithPhotos(PHOTO_BUCKETS.cars, userId, photos, [], async (photoPaths) => {
    const { data, error } = await supabase
      .from('rental_cars')
      .insert({ ...toEditableColumns(fields), photo_paths: photoPaths })
      .select('id')
      .single()
    if (error) throw error
    return data.id
  })
}

export function updateRentalCar(car, fields, photos) {
  return saveWithPhotos(
    PHOTO_BUCKETS.cars,
    car.userId,
    photos,
    car.photoPaths,
    async (photoPaths) => {
      const { error } = await supabase
        .from('rental_cars')
        .update({ ...toEditableColumns(fields), photo_paths: photoPaths })
        .eq('id', car.id)
      if (error) throw error
    },
  )
}

// Pause (false) or open again (true) for new requests.
export async function setRentalCarAvailable(id, isAvailable) {
  const { error } = await supabase
    .from('rental_cars')
    .update({ is_available: isAvailable })
    .eq('id', id)
  if (error) throw error
}

// Removing a car also removes its rental requests (the database does that automatically).
export async function deleteRentalCar(car) {
  const { error } = await supabase.from('rental_cars').delete().eq('id', car.id)
  if (error) throw error
  await removePhotos(PHOTO_BUCKETS.cars, car.photoPaths)
}
