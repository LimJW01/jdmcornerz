import { supabase } from '@/lib/supabase'
import { PHOTO_BUCKETS } from '@/constants/photos'
import { removePhotos, uploadPhotos } from '@/services/photoService'

// Half-cut and used parts for sale. Works the same way as carListingService.js does for cars.

const PART_LISTING_COLUMNS =
  'id, user_id, seller_name, contact_phone, title, category, brand, chassis, engine, grade, ' +
  'state, price, includes, description, photo_paths, status, created_at'

// Convert database names (snake_case) to the names used in the rest of the site (camelCase).
function toPartListing(row) {
  return {
    id: row.id,
    userId: row.user_id,
    sellerName: row.seller_name,
    contactPhone: row.contact_phone,
    title: row.title,
    category: row.category,
    brand: row.brand,
    chassis: row.chassis,
    engine: row.engine,
    grade: row.grade,
    state: row.state,
    price: row.price,
    includes: row.includes,
    description: row.description,
    photoPaths: row.photo_paths,
    status: row.status,
    createdAt: row.created_at,
  }
}

// The fields a seller can type in (the same list is used for creating and editing).
function toEditableColumns(fields) {
  return {
    seller_name: fields.sellerName,
    contact_phone: fields.contactPhone,
    title: fields.title,
    category: fields.category,
    brand: fields.brand,
    chassis: fields.chassis,
    engine: fields.engine,
    grade: fields.grade,
    state: fields.state,
    price: fields.price,
    includes: fields.includes,
    description: fields.description,
  }
}

// ---------- Reading ----------

// Parts for sale, newest first.
export async function fetchPartListings() {
  const { data, error } = await supabase
    .from('part_listings')
    .select(PART_LISTING_COLUMNS)
    .eq('status', 'active')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data.map(toPartListing)
}

export async function fetchPartListingById(id) {
  const { data, error } = await supabase
    .from('part_listings')
    .select(PART_LISTING_COLUMNS)
    .eq('id', id)
    .maybeSingle()
  if (error) throw error
  return data ? toPartListing(data) : null
}

// Everything the user has posted, including sold parts.
export async function fetchMyPartListings(userId) {
  const { data, error } = await supabase
    .from('part_listings')
    .select(PART_LISTING_COLUMNS)
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data.map(toPartListing)
}

// ---------- Creating, changing, removing ----------

// Uploads the photos first, then saves the part. If saving fails, the photos are removed again.
export async function createPartListing(userId, fields, files) {
  const photoPaths = await uploadPhotos(PHOTO_BUCKETS.parts, userId, files)
  const { data, error } = await supabase
    .from('part_listings')
    .insert({ ...toEditableColumns(fields), photo_paths: photoPaths })
    .select('id')
    .single()
  if (error) {
    await removePhotos(PHOTO_BUCKETS.parts, photoPaths)
    throw error
  }
  return data.id
}

export async function updatePartListing(id, fields) {
  const { error } = await supabase
    .from('part_listings')
    .update(toEditableColumns(fields))
    .eq('id', id)
  if (error) throw error
}

export async function setPartListingStatus(id, status) {
  const { error } = await supabase.from('part_listings').update({ status }).eq('id', id)
  if (error) throw error
}

export async function deletePartListing(part) {
  const { error } = await supabase.from('part_listings').delete().eq('id', part.id)
  if (error) throw error
  await removePhotos(PHOTO_BUCKETS.parts, part.photoPaths)
}
