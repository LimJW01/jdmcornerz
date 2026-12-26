import { supabase } from '@backend/supabaseClient'
import { saveWithPhotos } from '@backend/shared/photoService'
import { PHOTO_BUCKETS } from '@backend/shared/storageBuckets'

// Applications from car owners who want to become a workshop, a dealer or a car service, and the
// admin's decisions on them. Approving and rejecting run as database functions, which check that the
// person clicking is an admin.

const APPLICATION_COLUMNS =
  'id, user_id, business_type, service_category, business_name, ssm_number, contact_phone, area, ' +
  'state, brands, specialties, description, photo_paths, status, admin_note, created_at'

// Convert database names (snake_case) to the names used in the rest of the site (camelCase).
function toBusinessApplication(row) {
  return {
    id: row.id,
    userId: row.user_id,
    businessType: row.business_type,
    serviceCategory: row.service_category,
    businessName: row.business_name,
    ssmNumber: row.ssm_number,
    contactPhone: row.contact_phone,
    area: row.area,
    state: row.state,
    brands: row.brands,
    specialties: row.specialties,
    description: row.description,
    photoPaths: row.photo_paths,
    status: row.status,
    adminNote: row.admin_note,
    createdAt: row.created_at,
  }
}

// ---------- For applicants ----------

// The user's own applications, newest first.
export async function fetchMyBusinessApplications(userId) {
  const { data, error } = await supabase
    .from('business_applications')
    .select(APPLICATION_COLUMNS)
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data.map(toBusinessApplication)
}

// `photos`: of the shopfront, for workshops (see saveWithPhotos); [] for other businesses.
export function createBusinessApplication(userId, fields, photos) {
  return saveWithPhotos(PHOTO_BUCKETS.workshops, userId, photos, [], async (photoPaths) => {
    const { error } = await supabase.from('business_applications').insert({
      business_type: fields.businessType,
      service_category: fields.serviceCategory,
      business_name: fields.businessName,
      ssm_number: fields.ssmNumber,
      contact_phone: fields.contactPhone,
      area: fields.area,
      state: fields.state,
      brands: fields.brands,
      specialties: fields.specialties,
      description: fields.description,
      photo_paths: photoPaths,
    })
    if (error) throw error
  })
}

// ---------- For admins ----------

// Every application (the database only lets admins see other people's), oldest first.
export async function fetchBusinessApplications() {
  const { data, error } = await supabase
    .from('business_applications')
    .select(APPLICATION_COLUMNS)
    .order('created_at', { ascending: true })
  if (error) throw error
  return data.map(toBusinessApplication)
}

export async function approveBusinessApplication(id) {
  const { error } = await supabase.rpc('approve_business_application', { application_id: id })
  if (error) throw error
}

export async function rejectBusinessApplication(id, note) {
  const { error } = await supabase.rpc('reject_business_application', {
    application_id: id,
    note,
  })
  if (error) throw error
}
