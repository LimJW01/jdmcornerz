import { supabase } from '@/lib/supabase'

// The cars a user keeps in "My garage".
// The database rules make sure each call only sees and changes the logged-in user's own cars.

const GARAGE_CAR_COLUMNS = 'id, name, note'

export async function fetchGarageCars() {
  const { data, error } = await supabase
    .from('garage_cars')
    .select(GARAGE_CAR_COLUMNS)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

export async function createGarageCar({ name, note }) {
  const { data, error } = await supabase
    .from('garage_cars')
    .insert({ name, note })
    .select(GARAGE_CAR_COLUMNS)
    .single()
  if (error) throw error
  return data
}

export async function deleteGarageCar(id) {
  const { error } = await supabase.from('garage_cars').delete().eq('id', id)
  if (error) throw error
}
