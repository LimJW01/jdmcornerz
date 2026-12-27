import { supabase } from '@backend/supabaseClient'
import { attachListedBy } from '@backend/shared/memberProfileService'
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
// Newest first; `limit` asks for only the latest few.
export async function fetchCarListings(limit) {
  let query = supabase
    .from('car_listings')
    .select(CAR_LISTING_COLUMNS)
    .eq('status', 'active')
    .gt('expires_at', new Date().toISOString())
    .order('created_at', { ascending: false })
  if (limit) query = query.limit(limit)
  const { data, error } = await query
  if (error) throw error
  return attachListedBy(data.map(toCarListing), (car) => car.userId)
}

// Those of these cars that are still for sale, e.g. to compare them.
export async function fetchCarListingsByIds(ids) {
  const { data, error } = await supabase
    .from('car_listings')
    .select(CAR_LISTING_COLUMNS)
    .in('id', ids)
    .eq('status', 'active')
    .gt('expires_at', new Date().toISOString())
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
  return attachListedBy(data.map(toCarListing), (car) => car.userId)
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
