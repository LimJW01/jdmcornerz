import { supabase } from '@backend/supabaseClient'

// Part alerts: the chassis codes a member wants parts for (the part_alerts table). When someone
// posts a matching part, the database sends them a notification by itself.

const ALERT_COLUMNS = 'id, chassis'

// The logged-in person's alerts, oldest first. (Other people's are hidden by the database.)
export async function fetchPartAlerts() {
  const { data, error } = await supabase.from('part_alerts').select(ALERT_COLUMNS).order('id')
  if (error) throw error
  return data
}

export async function createPartAlert(chassis) {
  const { data, error } = await supabase
    .from('part_alerts')
    .insert({ chassis })
    .select(ALERT_COLUMNS)
    .single()
  if (error) throw error
  return data
}

export async function deletePartAlert(id) {
  const { error } = await supabase.from('part_alerts').delete().eq('id', id)
  if (error) throw error
}
