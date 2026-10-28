import { supabase } from '@/lib/supabase'

// The logged-in person's profile: their account type ('owner', 'workshop' or 'dealer')
// and the name they gave when signing up. Returns null if no profile is found.
export async function fetchProfile(userId) {
  const { data, error } = await supabase
    .from('profiles')
    .select('role, display_name')
    .eq('id', userId)
    .maybeSingle()
  if (error) throw error
  return data ? { role: data.role, displayName: data.display_name } : null
}
