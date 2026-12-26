import { supabase } from '@backend/supabaseClient'
import {
  WORKSHOP_COLUMNS,
  fetchManagedWorkshop,
  toWorkshop,
} from '@backend/workshops/workshopService'

// Who works at which workshop (the workshop_workers table). Workers can only read its bookings.
// They join with an invite, see workshopInviteService.js.

// The workers of one workshop, longest there first (only its manager can read them all).
export async function fetchWorkshopWorkers(workshopId) {
  const { data, error } = await supabase
    .from('workshop_workers')
    .select('id, worker_name, created_at')
    .eq('workshop_id', workshopId)
    .order('created_at')
  if (error) throw error
  return data.map((row) => ({ id: row.id, name: row.worker_name, joinedAt: row.created_at }))
}

// The workshop this account manages or else works at, or null.
export async function fetchWorkshopOf(userId) {
  const managed = await fetchManagedWorkshop(userId)
  if (managed) return managed
  const { data, error } = await supabase
    .from('workshop_workers')
    .select(`workshops(${WORKSHOP_COLUMNS})`)
    .eq('user_id', userId)
    .maybeSingle()
  if (error) throw error
  return data && toWorkshop(data.workshops)
}

export async function removeWorkshopWorker(id) {
  const { error } = await supabase.from('workshop_workers').delete().eq('id', id)
  if (error) throw error
}

// For a worker: stop working at their workshop.
export async function leaveWorkshop(userId) {
  const { error } = await supabase.from('workshop_workers').delete().eq('user_id', userId)
  if (error) throw error
}
