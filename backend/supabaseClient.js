import { createClient } from '@supabase/supabase-js'

// The address and public key come from the .env.local file (see .env.example).
// The publishable key is safe to ship in the website: what each user may see or
// change is controlled by database rules, not by hiding this key.
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing Supabase settings. Copy .env.example to .env.local and fill it in.')
}

// One shared connection used by the whole site: import { supabase } from '@backend/supabaseClient'
export const supabase = createClient(supabaseUrl, supabaseKey)
