import { computed, ref } from 'vue'
import { supabase } from '@/lib/supabase'

// Declared outside the function so the whole site shares one "who is logged in" value.
const user = ref(null)
let initPromise = null

// Checks once, when the site opens, whether the visitor is already logged in,
// then keeps `user` up to date after every login or logout.
export function initAuth() {
  if (!initPromise) {
    initPromise = supabase.auth.getSession().then(({ data }) => {
      user.value = data.session?.user ?? null
    })
    supabase.auth.onAuthStateChange((_event, session) => {
      user.value = session?.user ?? null
    })
  }
  return initPromise
}

export function useAuth() {
  const isLoggedIn = computed(() => user.value !== null)
  const displayName = computed(
    () => user.value?.user_metadata?.display_name || user.value?.email || '',
  )

  return { user, isLoggedIn, displayName }
}
