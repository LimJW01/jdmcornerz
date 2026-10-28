import { computed, ref } from 'vue'
import { supabase } from '@/lib/supabase'
import { fetchRole } from '@/services/profileService'

// Declared outside the function so the whole site shares one "who is logged in" value.
const user = ref(null)
const role = ref(null) // 'owner', 'workshop' or 'dealer'
let initPromise = null

async function loadRole() {
  if (!user.value) {
    role.value = null
    return
  }
  try {
    role.value = await fetchRole(user.value.id)
  } catch (err) {
    console.error(err)
    role.value = null
  }
}

// Checks once, when the site opens, whether the visitor is already logged in,
// then keeps `user` and `role` up to date after every login or logout.
export function initAuth() {
  if (!initPromise) {
    initPromise = supabase.auth.getSession().then(async ({ data }) => {
      user.value = data.session?.user ?? null
      await loadRole()
    })
    supabase.auth.onAuthStateChange((_event, session) => {
      user.value = session?.user ?? null
      // Deferred on purpose: calling the database from inside this callback can freeze it.
      setTimeout(loadRole, 0)
    })
  }
  return initPromise
}

export function useAuth() {
  const isLoggedIn = computed(() => user.value !== null)
  const isWorkshop = computed(() => role.value === 'workshop')
  const displayName = computed(
    () => user.value?.user_metadata?.display_name || user.value?.email || '',
  )

  return { user, isLoggedIn, isWorkshop, displayName }
}
