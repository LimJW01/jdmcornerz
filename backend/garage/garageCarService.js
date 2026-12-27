import { supabase } from '@backend/supabaseClient'
import { removePassportPhotos } from '@backend/garage/passportEntryService'

// The cars people keep in "My garage" and their reminder dates (the garage_cars table).
// The database rules make sure people only see and change their own.

const GARAGE_CAR_COLUMNS = 'id, name, note, road_tax_expiry, insurance_expiry, next_service_date'

// Convert database names (snake_case) to the names used in the rest of the site (camelCase).
function toGarageCar(row) {
  return {
    id: row.id,
    name: row.name,
    note: row.note,
    roadTaxExpiry: row.road_tax_expiry,
    insuranceExpiry: row.insurance_expiry,
    nextServiceDate: row.next_service_date,
  }
}

export async function fetchGarageCars() {
  const { data, error } = await supabase
    .from('garage_cars')
    .select(GARAGE_CAR_COLUMNS)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data.map(toGarageCar)
}

export async function fetchGarageCarById(id) {
  const { data, error } = await supabase
    .from('garage_cars')
    .select(GARAGE_CAR_COLUMNS)
    .eq('id', id)
    .maybeSingle()
  if (error) throw error
  return data ? toGarageCar(data) : null
}

export async function createGarageCar({ name, note }) {
  const { data, error } = await supabase
    .from('garage_cars')
    .insert({ name, note })
    .select(GARAGE_CAR_COLUMNS)
    .single()
  if (error) throw error
  return toGarageCar(data)
}

// Saves the name, note and next service date. An empty date clears that reminder.
// (Road tax and insurance dates follow the renewals, see garageRenewalService.js.)
export async function updateGarageCar(id, fields) {
  const { error } = await supabase
    .from('garage_cars')
    .update({
      name: fields.name,
      note: fields.note,
      next_service_date: fields.nextServiceDate || null,
    })
    .eq('id', id)
  if (error) throw error
}

// Removing a car also removes its service records, renewals and Car Passport (the database does that
// by itself, except for the photos).
export async function deleteGarageCar(id) {
  await removePassportPhotos({ garage_car_id: id })
  const { error } = await supabase.from('garage_cars').delete().eq('id', id)
  if (error) throw error
}
