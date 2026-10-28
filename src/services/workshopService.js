import { supabase } from '@/lib/supabase'

// The columns the site shows. (owner_id is deliberately left out: it is internal.)
const WORKSHOP_COLUMNS =
  'id, name, area, state, brands, specialties, rating, review_count, verified, description'

// Database columns use snake_case (review_count). The rest of the site uses
// camelCase (reviewCount), so we convert here, in one place only.
function toWorkshop(row) {
  const { review_count: reviewCount, ...rest } = row
  return { ...rest, reviewCount }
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
    .eq('owner_id', userId)
    .limit(1)
    .maybeSingle()
  if (error) throw error
  return data
}
