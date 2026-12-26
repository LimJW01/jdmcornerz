import { supabase } from '@backend/supabaseClient'

// Each garage car's service and modification log (the garage_service_records table).
// The database rules make sure people only see and change their own.

const SERVICE_RECORD_COLUMNS = 'id, service_date, description, mileage_km, cost, workshop_name'

// Convert database names (snake_case) to the names used in the rest of the site (camelCase).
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
