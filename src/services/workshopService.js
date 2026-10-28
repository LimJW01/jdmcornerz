import { supabase } from '@/lib/supabase'

// Database columns use snake_case (review_count). The rest of the site uses
// camelCase (reviewCount), so we convert here, in one place only.
function toWorkshop(row) {
  const { review_count: reviewCount, ...rest } = row
  return { ...rest, reviewCount }
}

export async function fetchWorkshops() {
  const { data, error } = await supabase.from('workshops').select('*').order('name')
  if (error) throw error
  return data.map(toWorkshop)
}
