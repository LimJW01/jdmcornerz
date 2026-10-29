import { supabase } from '@/lib/supabase'

// Businesses offering car services: road tax, insurance, inspection and JPJ runners
// (the service_vendors table). Appointments with them are in serviceAppointmentService.js.

export const SERVICE_VENDOR_COLUMNS =
  'id, category, name, area, state, description, contact_phone, price_from, price_unit, ' +
  'turnaround, comes_to_you, verified'

// Convert database names (snake_case) to the names used in the rest of the site (camelCase).
export function toServiceVendor(row) {
  return {
    id: row.id,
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
  return data.map(toServiceVendor)
}

export async function fetchServiceVendorById(id) {
  const { data, error } = await supabase
    .from('service_vendors')
    .select(SERVICE_VENDOR_COLUMNS)
    .eq('id', id)
    .maybeSingle()
  if (error) throw error
  return data ? toServiceVendor(data) : null
}
