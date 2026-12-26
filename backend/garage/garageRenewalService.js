import { supabase } from '@backend/supabaseClient'

// Each garage car's road tax and insurance renewals (the garage_renewals table).
// The database rules make sure people only see and change their own.
// Adding or removing a renewal also moves the car's expiry date (a database trigger does that),
// so reload the car afterwards.

const RENEWAL_COLUMNS = 'id, kind, renewed_on, valid_until, cost, provider'

// Convert database names (snake_case) to the names used in the rest of the site (camelCase).
function toRenewal(row) {
  return {
    id: row.id,
    kind: row.kind,
    renewedOn: row.renewed_on,
    validUntil: row.valid_until,
    cost: row.cost,
    provider: row.provider,
  }
}

// One car's renewals, the latest expiry date first.
export async function fetchGarageRenewals(garageCarId) {
  const { data, error } = await supabase
    .from('garage_renewals')
    .select(RENEWAL_COLUMNS)
    .eq('garage_car_id', garageCarId)
    .order('valid_until', { ascending: false })
  if (error) throw error
  return data.map(toRenewal)
}

export async function createGarageRenewal(garageCarId, fields) {
  const { error } = await supabase.from('garage_renewals').insert({
    garage_car_id: garageCarId,
    kind: fields.kind,
    renewed_on: fields.renewedOn,
    valid_until: fields.validUntil,
    cost: fields.cost,
    provider: fields.provider,
  })
  if (error) throw error
}

export async function deleteGarageRenewal(id) {
  const { error } = await supabase.from('garage_renewals').delete().eq('id', id)
  if (error) throw error
}
