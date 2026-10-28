import { supabase } from '@/lib/supabase'
import { removePhotos, uploadPhotos } from '@/services/photoService'

const LISTING_COLUMNS =
  'id, user_id, seller_type, seller_name, contact_phone, title, brand, model, chassis, year, ' +
  'mileage_km, price, transmission, location_state, description, photo_paths, status, expires_at, created_at'

// Convert database names (snake_case) to the names used in the rest of the site (camelCase).
function toListing(row) {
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
    locationState: row.location_state,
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
    location_state: fields.locationState,
    description: fields.description,
  }
}

// ---------- Reading ----------

// Live listings for everyone to browse (the database hides sold and expired ones).
export async function fetchLiveListings() {
  const { data, error } = await supabase
    .from('car_listings')
    .select(LISTING_COLUMNS)
    .eq('status', 'active')
    .gt('expires_at', new Date().toISOString())
    .order('created_at', { ascending: false })
  if (error) throw error
  return data.map(toListing)
}

export async function fetchListingById(id) {
  const { data, error } = await supabase
    .from('car_listings')
    .select(LISTING_COLUMNS)
    .eq('id', id)
    .maybeSingle()
  if (error) throw error
  return data ? toListing(data) : null
}

// Everything the user has posted, including sold and expired listings.
export async function fetchMyListings(userId) {
  const { data, error } = await supabase
    .from('car_listings')
    .select(LISTING_COLUMNS)
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data.map(toListing)
}

// ---------- Creating, changing, removing ----------

// Uploads the photos first, then saves the listing. If saving fails, the photos are removed again.
export async function createListing(userId, fields, files) {
  const photoPaths = await uploadPhotos(userId, files)
  const { data, error } = await supabase
    .from('car_listings')
    .insert({ ...toEditableColumns(fields), photo_paths: photoPaths })
    .select('id')
    .single()
  if (error) {
    await removePhotos(photoPaths)
    throw error
  }
  return data.id
}

export async function updateListing(id, fields) {
  const { error } = await supabase
    .from('car_listings')
    .update(toEditableColumns(fields))
    .eq('id', id)
  if (error) throw error
}

export async function setListingStatus(id, status) {
  const { error } = await supabase.from('car_listings').update({ status }).eq('id', id)
  if (error) throw error
}

// Any new value makes the database set the expiry to 60 days from now.
export async function renewListing(id) {
  const { error } = await supabase
    .from('car_listings')
    .update({ expires_at: new Date().toISOString() })
    .eq('id', id)
  if (error) throw error
}

export async function deleteListing(listing) {
  const { error } = await supabase.from('car_listings').delete().eq('id', listing.id)
  if (error) throw error
  await removePhotos(listing.photoPaths)
}

// ---------- Reporting ----------

export async function reportListing({ listingId, reason, details }) {
  const { error } = await supabase
    .from('listing_reports')
    .insert({ listing_id: listingId, reason, details })
  if (error) throw error
}
