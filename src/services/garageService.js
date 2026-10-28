import { supabase } from '@/lib/supabase'

// The database rules make sure each call only sees the logged-in user's own cars.

export async function fetchCars() {
  const { data, error } = await supabase
    .from('garage_cars')
    .select('id, name, note')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

export async function addCar({ name, note }) {
  const { data, error } = await supabase
    .from('garage_cars')
    .insert({ name, note })
    .select('id, name, note')
    .single()
  if (error) throw error
  return data
}

export async function removeCar(id) {
  const { error } = await supabase.from('garage_cars').delete().eq('id', id)
  if (error) throw error
}
