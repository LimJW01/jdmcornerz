import { supabase } from '@backend/supabaseClient'
import { attachListedBy } from '@backend/reviews/memberProfileService'

// Businesses offering car services: towing, road tax, insurance, inspection and JPJ runners
// (the service_vendors table). Appointments with them are in serviceAppointmentService.js.

export const SERVICE_VENDOR_COLUMNS =
  'id, manager_id, category, name, area, state, description, contact_phone, price_from, ' +
  'price_unit, turnaround, comes_to_you, verified, rating, review_count'

// Convert database names (snake_case) to the names used in the rest of the site (camelCase).
export function toServiceVendor(row) {
  return {
    id: row.id,
    managerId: row.manager_id,
    category: row.category,
    name: row.name,
    area: row.area,
    state: row.state,
    description: row.description,
    contactPhone: row.contact_phone,
    priceFrom: row.price_from,
    priceUnit: row.price_unit,
    turnaround: row.turnaround,
    comesToYou: row.comes_to_you,
    verified: row.verified,
    rating: row.rating,
    reviewCount: row.review_count,
  }
}

// Every vendor, verified ones first.
export async function fetchServiceVendors() {
  const { data, error } = await supabase
    .from('service_vendors')
    .select(SERVICE_VENDOR_COLUMNS)
    .order('verified', { ascending: false })
    .order('name')
  if (error) throw error
  return attachListedBy(data.map(toServiceVendor), (vendor) => vendor.managerId)
}

export async function fetchServiceVendorById(id) {
  const { data, error } = await supabase
    .from('service_vendors')
    .select(SERVICE_VENDOR_COLUMNS)
    .eq('id', id)
    .maybeSingle()
  if (error) throw error
  if (!data) return null
  const [vendor] = await attachListedBy([toServiceVendor(data)], (item) => item.managerId)
  return vendor
}

// The vendor managed by this login account, or null if the account manages none.
export async function fetchManagedServiceVendor(userId) {
  const { data, error } = await supabase
    .from('service_vendors')
    .select(SERVICE_VENDOR_COLUMNS)
    .eq('manager_id', userId)
    .limit(1)
    .maybeSingle()
  if (error) throw error
  return data && toServiceVendor(data)
}

// The details a vendor can change on their own page.
export async function updateServiceVendor(id, fields) {
  const { error } = await supabase
    .from('service_vendors')
    .update({
      area: fields.area,
      state: fields.state,
      description: fields.description,
      contact_phone: fields.contactPhone,
      price_from: fields.priceFrom,
      price_unit: fields.priceUnit,
      turnaround: fields.turnaround,
      comes_to_you: fields.comesToYou,
    })
    .eq('id', id)
  if (error) throw error
}
