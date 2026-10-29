import { supabase } from '@/lib/supabase'

// The cars a user keeps in "My garage", their reminder dates, and their service records.
// The database rules make sure each call only sees and changes the logged-in user's own data.

const GARAGE_CAR_COLUMNS = 'id, name, note, road_tax_expiry, insurance_expiry, next_service_date'

const SERVICE_RECORD_COLUMNS = 'id, service_date, description, mileage_km, cost, workshop_name'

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

function toServiceRecord(row) {
  return {
    id: row.id,
    serviceDate: row.service_date,
    description: row.description,
    mileageKm: row.mileage_km,
    cost: row.cost,
    workshopName: row.workshop_name,
  }
}

// ---------- Cars ----------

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

// Saves the name, note and reminder dates. An empty date clears that reminder.
export async function updateGarageCar(id, fields) {
  const { error } = await supabase
    .from('garage_cars')
    .update({
      name: fields.name,
      note: fields.note,
      road_tax_expiry: fields.roadTaxExpiry || null,
      insurance_expiry: fields.insuranceExpiry || null,
      next_service_date: fields.nextServiceDate || null,
    })
    .eq('id', id)
  if (error) throw error
}

// Removing a car also removes its service records (the database does that automatically).
export async function deleteGarageCar(id) {
  const { error } = await supabase.from('garage_cars').delete().eq('id', id)
  if (error) throw error
}

// ---------- Service records ----------

// One car's service and modification history, newest first.
export async function fetchGarageServiceRecords(garageCarId) {
  const { data, error } = await supabase
    .from('garage_service_records')
    .select(SERVICE_RECORD_COLUMNS)
    .eq('garage_car_id', garageCarId)
    .order('service_date', { ascending: false })
  if (error) throw error
  return data.map(toServiceRecord)
}

export async function createGarageServiceRecord(garageCarId, fields) {
  const { error } = await supabase.from('garage_service_records').insert({
    garage_car_id: garageCarId,
    service_date: fields.serviceDate,
    description: fields.description,
    mileage_km: fields.mileageKm,
    cost: fields.cost,
    workshop_name: fields.workshopName,
  })
  if (error) throw error
}

export async function deleteGarageServiceRecord(id) {
  const { error } = await supabase.from('garage_service_records').delete().eq('id', id)
  if (error) throw error
}
