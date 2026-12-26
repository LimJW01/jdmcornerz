import { supabase } from '@backend/supabaseClient'

// Invite links for workshop workers (the workshop_invites table). Each works once, for 7 days;
// the database makes the code.

const INVITE_COLUMNS = 'id, code, expires_at'

function toInvite(row) {
  return { id: row.id, code: row.code, expiresAt: row.expires_at }
}

// ---------- For the manager ----------

// The invites of one workshop that can still be used, newest first.
export async function fetchWorkshopInvites(workshopId) {
  const { data, error } = await supabase
    .from('workshop_invites')
    .select(INVITE_COLUMNS)
    .eq('workshop_id', workshopId)
    .gt('expires_at', new Date().toISOString())
    .order('created_at', { ascending: false })
  if (error) throw error
  return data.map(toInvite)
}

export async function createWorkshopInvite(workshopId) {
  const { data, error } = await supabase
    .from('workshop_invites')
    .insert({ workshop_id: workshopId })
    .select(INVITE_COLUMNS)
    .single()
  if (error) throw error
  return toInvite(data)
}

export async function cancelWorkshopInvite(id) {
  const { error } = await supabase.from('workshop_invites').delete().eq('id', id)
  if (error) throw error
}

// ---------- For the new worker ----------

// The name of the workshop an invite is for, or null when it has expired or was used.
export async function fetchInvitedWorkshopName(code) {
  const { data, error } = await supabase.rpc('invited_workshop_name', { invite_code: code })
  if (error) throw error
  return data
}

export async function joinWorkshop(code) {
  const { error } = await supabase.rpc('join_workshop', { invite_code: code })
  if (error) throw error
}
