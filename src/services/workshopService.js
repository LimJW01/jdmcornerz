import { supabase } from '@/lib/supabase'

// The columns the site shows. (manager_id is deliberately left out: it is internal.)
const WORKSHOP_COLUMNS =
  'id, name, area, state, brands, specialties, rating, review_count, verified, description'

// Convert database names (snake_case) to the names used in the rest of the site (camelCase).
function toWorkshop(row) {
  return {
    id: row.id,
    name: row.name,
    area: row.area,
    state: row.state,
    brands: row.brands,
    specialties: row.specialties,
    rating: row.rating,
    reviewCount: row.review_count,
    verified: row.verified,
    description: row.description,
  }
}

export async function fetchWorkshops() {
  const { data, error } = await supabase.from('workshops').select(WORKSHOP_COLUMNS).order('name')
  if (error) throw error
  return data.map(toWorkshop)
}

export async function fetchWorkshopById(id) {
  const { data, error } = await supabase
    .from('workshops')
    .select(WORKSHOP_COLUMNS)
    .eq('id', id)
    .maybeSingle()
  if (error) throw error
  return data ? toWorkshop(data) : null
}

// The workshop managed by this login account, or null if the account manages none.
export async function fetchManagedWorkshop(userId) {
  const { data, error } = await supabase
    .from('workshops')
    .select('id, name, area, state')
    .eq('manager_id', userId)
    .limit(1)
    .maybeSingle()
  if (error) throw error
  return data
}
