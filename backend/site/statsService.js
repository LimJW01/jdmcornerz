import { supabase } from '@backend/supabaseClient'

// Asks the database how many rows a table has, without downloading the rows themselves.
async function countRows(table, filter) {
  let query = supabase.from(table).select('*', { count: 'exact', head: true })
  if (filter) query = filter(query)
  const { count, error } = await query
  if (error) throw error
  return count
}

// The numbers shown on the home page.
export async function fetchSiteStats() {
  const [workshops, parts, cars, meets] = await Promise.all([
    countRows('workshops'),
    countRows('part_listings', (query) => query.eq('status', 'active')),
    countRows('car_listings', (query) => query.eq('status', 'active')),
    countRows('car_meets', (query) => query.gte('starts_at', new Date().toISOString())),
  ])
  return { workshops, parts, cars, meets }
}
