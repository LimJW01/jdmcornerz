import { supabase } from '@backend/supabaseClient'
import { attachListedBy } from '@backend/reviews/memberProfileService'
import { PHOTO_BUCKETS } from '@backend/shared/storageBuckets'
import { removePhotos, saveWithPhotos } from '@backend/shared/photoService'

export const CAR_LISTING_COLUMNS =
  'id, user_id, seller_type, seller_name, contact_phone, title, brand, model, chassis, year, ' +
  'mileage_km, price, transmission, state, description, photo_paths, status, expires_at, created_at'

// Convert database names (snake_case) to the names used in the rest of the site (camelCase).
export function toCarListing(row) {
  return {
    id: row.id,
    userId: row.user_id,
    sellerType: row.seller_type,
    sellerName: row.seller_name,
    contactPhone: row.contact_phone,
    title: row.title,
    brand: row.brand,
    model: row.model,
    chassis: row.chassis,
    year: row.year,
    mileageKm: row.mileage_km,
    price: row.price,
    transmission: row.transmission,
    state: row.state,
    description: row.description,
    photoPaths: row.photo_paths,
    status: row.status,
    expiresAt: row.expires_at,
    createdAt: row.created_at,
  }
}

// The fields a seller can type in (the same list is used for creating and editing).
function toEditableColumns(fields) {
  return {
    seller_name: fields.sellerName,
    contact_phone: fields.contactPhone,
    title: fields.title,
    brand: fields.brand,
    model: fields.model,
    chassis: fields.chassis,
    year: fields.year,
    mileage_km: fields.mileageKm,
    price: fields.price,
    transmission: fields.transmission,
    state: fields.state,
    description: fields.description,
  }
}

// ---------- Reading ----------

// Live listings for everyone to browse (the database hides sold and expired ones).
export async function fetchCarListings() {
  const { data, error } = await supabase
    .from('car_listings')
    .select(CAR_LISTING_COLUMNS)
    .eq('status', 'active')
    .gt('expires_at', new Date().toISOString())
    .order('created_at', { ascending: false })
  if (error) throw error
  return attachListedBy(data.map(toCarListing), (car) => car.userId)
}

export async function fetchCarListingById(id) {
  const { data, error } = await supabase
    .from('car_listings')
    .select(CAR_LISTING_COLUMNS)
    .eq('id', id)
    .maybeSingle()
  if (error) throw error
  if (!data) return null
  const [car] = await attachListedBy([toCarListing(data)], (item) => item.userId)
  return car
}

// Everything the user has posted, including sold and expired listings.
export async function fetchMyCarListings(userId) {
  const { data, error } = await supabase
    .from('car_listings')
    .select(CAR_LISTING_COLUMNS)
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data.map(toCarListing)
}

// ---------- Creating, changing, removing ----------

// `photos`: the photos in order, see saveWithPhotos in photoService.js. Returns the new id.
export function createCarListing(userId, fields, photos) {
  return saveWithPhotos(PHOTO_BUCKETS.cars, userId, photos, [], async (photoPaths) => {
    const { data, error } = await supabase
      .from('car_listings')
      .insert({ ...toEditableColumns(fields), photo_paths: photoPaths })
      .select('id')
      .single()
    if (error) throw error
    return data.id
  })
}

export function updateCarListing(car, fields, photos) {
  return saveWithPhotos(
    PHOTO_BUCKETS.cars,
    car.userId,
    photos,
    car.photoPaths,
    async (photoPaths) => {
      const { error } = await supabase
        .from('car_listings')
        .update({ ...toEditableColumns(fields), photo_paths: photoPaths })
        .eq('id', car.id)
      if (error) throw error
    },
  )
}

export async function setCarListingStatus(id, status) {
  const { error } = await supabase.from('car_listings').update({ status }).eq('id', id)
  if (error) throw error
}

// Any new value makes the database set the expiry to 60 days from now.
export async function renewCarListing(id) {
  const { error } = await supabase
    .from('car_listings')
    .update({ expires_at: new Date().toISOString() })
    .eq('id', id)
  if (error) throw error
}

export async function deleteCarListing(car) {
  const { error } = await supabase.from('car_listings').delete().eq('id', car.id)
  if (error) throw error
  await removePhotos(PHOTO_BUCKETS.cars, car.photoPaths)
}

// ---------- Reporting ----------

export async function reportCarListing({ carListingId, reason, details }) {
  const { error } = await supabase
    .from('car_listing_reports')
    .insert({ car_listing_id: carListingId, reason, details })
  if (error) throw error
}

// For admins: every report, newest first, with the reported car (null if it was already deleted).
export async function fetchCarListingReports() {
  const { data, error } = await supabase
    .from('car_listing_reports')
    .select(`id, reason, details, created_at, car_listings(${CAR_LISTING_COLUMNS})`)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data.map((row) => ({
    id: row.id,
    reason: row.reason,
    details: row.details,
    createdAt: row.created_at,
    car: row.car_listings ? toCarListing(row.car_listings) : null,
  }))
}

// For admins: close a report without removing the car (e.g. the report was a mistake).
export async function dismissCarListingReport(id) {
  const { error } = await supabase.from('car_listing_reports').delete().eq('id', id)
  if (error) throw error
}
