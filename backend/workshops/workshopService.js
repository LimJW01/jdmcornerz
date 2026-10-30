import { supabase } from '@backend/supabaseClient'
import { attachListedBy } from '@backend/reviews/memberProfileService'

// The columns the site shows. manager_id is only used to show who runs the workshop.
const WORKSHOP_COLUMNS =
  'id, manager_id, name, area, state, brands, specialties, rating, review_count, verified, ' +
  'description'

// Convert database names (snake_case) to the names used in the rest of the site (camelCase).
function toWorkshop(row) {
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
    .select('id, name, area, state')
    .eq('manager_id', userId)
    .limit(1)
    .maybeSingle()
  if (error) throw error
  return data
}
