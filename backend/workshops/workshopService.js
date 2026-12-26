import { supabase } from '@backend/supabaseClient'
import { attachListedBy } from '@backend/shared/memberProfileService'
import { saveWithPhotos } from '@backend/shared/photoService'
import { PHOTO_BUCKETS } from '@backend/shared/storageBuckets'

// manager_id is only used to show who runs the workshop.
export const WORKSHOP_COLUMNS =
  'id, manager_id, name, area, state, brands, specialties, rating, review_count, verified, ' +
  'description, address, contact_phone, opening_hours, photo_paths'

// Convert database names (snake_case) to the names used in the rest of the site (camelCase).
export function toWorkshop(row) {
  return {
    id: row.id,
    managerId: row.manager_id,
    name: row.name,
    area: row.area,
    state: row.state,
    brands: row.brands,
    specialties: row.specialties,
    rating: row.rating,
    reviewCount: row.review_count,
    verified: row.verified,
    description: row.description,
    address: row.address,
    contactPhone: row.contact_phone,
    openingHours: row.opening_hours,
    photoPaths: row.photo_paths,
  }
}

export async function fetchWorkshops() {
  const { data, error } = await supabase.from('workshops').select(WORKSHOP_COLUMNS).order('name')
  if (error) throw error
  return attachListedBy(data.map(toWorkshop), (workshop) => workshop.managerId)
}

export async function fetchWorkshopById(id) {
  const { data, error } = await supabase
    .from('workshops')
    .select(WORKSHOP_COLUMNS)
    .eq('id', id)
    .maybeSingle()
  if (error) throw error
  if (!data) return null
  const [workshop] = await attachListedBy([toWorkshop(data)], (item) => item.managerId)
  return workshop
}

// The workshop managed by this login account, or null if the account manages none.
export async function fetchManagedWorkshop(userId) {
  const { data, error } = await supabase
    .from('workshops')
    .select(WORKSHOP_COLUMNS)
    .eq('manager_id', userId)
    .limit(1)
    .maybeSingle()
  if (error) throw error
  return data && toWorkshop(data)
}

// The details a workshop can change on its own page. `photos`: in order, see saveWithPhotos.
export function updateWorkshop(workshop, fields, photos) {
  return saveWithPhotos(
    PHOTO_BUCKETS.workshops,
    workshop.managerId,
    photos,
    workshop.photoPaths,
    async (photoPaths) => {
      const { error } = await supabase
        .from('workshops')
        .update({
          area: fields.area,
          state: fields.state,
          address: fields.address,
          contact_phone: fields.contactPhone,
          opening_hours: fields.openingHours,
          brands: fields.brands,
          specialties: fields.specialties,
          description: fields.description,
          photo_paths: photoPaths,
        })
        .eq('id', workshop.id)
      if (error) throw error
    },
  )
}
