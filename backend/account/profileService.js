import { supabase } from '@backend/supabaseClient'

// The logged-in person's profile: their account type ('owner', 'workshop', 'dealer', 'service' or
// 'admin'), the name shown on the site, and the phone number used to fill in forms.
// Returns null if no profile is found.
export async function fetchProfile(userId) {
  const { data, error } = await supabase
    .from('profiles')
    .select('role, display_name, phone')
    .eq('id', userId)
    .maybeSingle()
  if (error) throw error
  return data ? { role: data.role, displayName: data.display_name, phone: data.phone } : null
}

export async function updateProfile(userId, { displayName, phone }) {
  const { error } = await supabase
    .from('profiles')
    .update({ display_name: displayName, phone })
    .eq('id', userId)
  if (error) throw error
}
