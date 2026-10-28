import { supabase } from '@/lib/supabase'

// Half-cut and used parts for sale.

const PART_COLUMNS = 'id, title, chassis, brand, engine, grade, state, price, includes'

// Convert database names (snake_case) to the names used in the rest of the site (camelCase).
// (Every part column is a single word, so the names happen to be the same.)
function toPart(row) {
  return {
    id: row.id,
    title: row.title,
    chassis: row.chassis,
    brand: row.brand,
    engine: row.engine,
    grade: row.grade,
    state: row.state,
    price: row.price,
    includes: row.includes,
  }
}

export async function fetchParts() {
  const { data, error } = await supabase.from('parts').select(PART_COLUMNS).order('id')
  if (error) throw error
  return data.map(toPart)
}
