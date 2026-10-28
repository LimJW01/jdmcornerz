import { supabase } from '@/lib/supabase'

// The account type of a user: 'owner', 'workshop' or 'dealer' (null if not found).
export async function fetchRole(userId) {
  const { data, error } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', userId)
    .maybeSingle()
  if (error) throw error
  return data?.role ?? null
}
