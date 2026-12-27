import { supabase } from '@backend/supabaseClient'

// Companies the site links to (the partners table): licensed car rental companies ('rentals') and
// marketplaces with more cars for sale ('cars'). Everyone can read them, only admins change them.

const PARTNER_COLUMNS = 'id, kind, name, website, areas, description, licence_number, price_from'

// Convert database names (snake_case) to the names used in the rest of the site (camelCase).
function toPartner(row) {
  return {
    id: row.id,
    kind: row.kind,
    name: row.name,
    website: row.website,
    areas: row.areas,
    description: row.description,
    licenceNumber: row.licence_number,
    priceFrom: row.price_from,
  }
}

function toColumns(fields) {
  return {
    kind: fields.kind,
    name: fields.name,
    website: fields.website,
    areas: fields.areas,
    description: fields.description,
    licence_number: fields.licenceNumber,
    price_from: fields.priceFrom,
  }
}

// Every partner, or only one kind.
export async function fetchPartners(kind) {
  let query = supabase.from('partners').select(PARTNER_COLUMNS).order('name')
  if (kind) query = query.eq('kind', kind)
  const { data, error } = await query
  if (error) throw error
  return data.map(toPartner)
}

export async function createPartner(fields) {
  const { error } = await supabase.from('partners').insert(toColumns(fields))
  if (error) throw error
}

export async function updatePartner(id, fields) {
  const { error } = await supabase.from('partners').update(toColumns(fields)).eq('id', id)
  if (error) throw error
}

export async function deletePartner(id) {
  const { error } = await supabase.from('partners').delete().eq('id', id)
  if (error) throw error
}
