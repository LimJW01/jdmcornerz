import { supabase } from '@backend/supabaseClient'
import { attachListedBy } from '@backend/reviews/memberProfileService'
import { PHOTO_BUCKETS } from '@backend/shared/storageBuckets'
import { removePhotos, saveWithPhotos } from '@backend/shared/photoService'

// Half-cut and used parts for sale. Works the same way as carListingService.js does for cars.

export const PART_LISTING_COLUMNS =
  'id, user_id, seller_name, contact_phone, title, category, brand, chassis, engine, grade, ' +
  'state, price, includes, description, photo_paths, status, seller_type, created_at'

// Convert database names (snake_case) to the names used in the rest of the site (camelCase).
export function toPartListing(row) {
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
    sellerType: row.seller_type,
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
  return attachListedBy(data.map(toPartListing), (part) => part.userId)
}

export async function fetchPartListingById(id) {
  const { data, error } = await supabase
    .from('part_listings')
    .select(PART_LISTING_COLUMNS)
    .eq('id', id)
    .maybeSingle()
  if (error) throw error
  if (!data) return null
  const [part] = await attachListedBy([toPartListing(data)], (item) => item.userId)
  return part
}

// Everything the user has posted, including sold parts.
export async function fetchMyPartListings(userId) {
  const { data, error } = await supabase
    .from('part_listings')
    .select(PART_LISTING_COLUMNS)
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
  if (error) throw error
  return attachListedBy(data.map(toPartListing), (part) => part.userId)
}

// ---------- Creating, changing, removing ----------

// `photos`: the photos in order, see saveWithPhotos in photoService.js. Returns the new id.
export function createPartListing(userId, fields, photos) {
  return saveWithPhotos(PHOTO_BUCKETS.parts, userId, photos, [], async (photoPaths) => {
    const { data, error } = await supabase
      .from('part_listings')
      .insert({ ...toEditableColumns(fields), photo_paths: photoPaths })
      .select('id')
      .single()
    if (error) throw error
    return data.id
  })
}

export function updatePartListing(part, fields, photos) {
  return saveWithPhotos(
    PHOTO_BUCKETS.parts,
    part.userId,
    photos,
    part.photoPaths,
    async (photoPaths) => {
      const { error } = await supabase
        .from('part_listings')
        .update({ ...toEditableColumns(fields), photo_paths: photoPaths })
        .eq('id', part.id)
      if (error) throw error
    },
  )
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
