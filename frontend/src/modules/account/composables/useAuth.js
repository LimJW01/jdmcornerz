import { computed, ref } from 'vue'
import { fetchLoggedInUser, watchLoggedInUser } from '@backend/account/authService'
import { reportError } from '@backend/shared/errorReportService'
import { fetchProfile } from '@backend/account/profileService'

// Declared outside the function so the whole site shares one "who is logged in" value.
const user = ref(null) // the login account (id, email)
const profile = ref(null) // { role, displayName } from the profiles table
let ready = null // done once the person now logged in, and their profile, are known

async function loadProfile() {
  const userId = user.value?.id
  let loaded = null
  if (userId) {
    try {
      loaded = await fetchProfile(userId)
    } catch (err) {
      reportError(err, 'useAuth: loadProfile')
    }
  }
  if (user.value?.id === userId) profile.value = loaded // unless someone else logged in meanwhile
}

// Loads the profile again, e.g. after it was changed on the Account settings page.
export const refreshProfile = loadProfile

// Checks once, when the site opens, whether the visitor is already logged in,
// then keeps `user` and `profile` up to date after every login or logout.
// The router waits for this before every page, so pages can rely on the profile being there.
export function initAuth() {
  if (!ready) {
    ready = fetchLoggedInUser().then(async (current) => {
      user.value = current
      await loadProfile()
    })
    watchLoggedInUser((current) => {
      const isSamePerson = current?.id === user.value?.id
      user.value = current
      // Deferred on purpose: calling the database from inside this callback can freeze it.
      const loaded = new Promise((resolve) => setTimeout(() => loadProfile().then(resolve), 0))
      if (!isSamePerson) {
        profile.value = null
        ready = loaded
      }
    })
  }
  return ready
}

export function useAuth() {
  const isLoggedIn = computed(() => user.value !== null)
  const role = computed(() => profile.value?.role ?? null) // 'owner', 'workshop', 'dealer', 'service' or 'admin'
  const isAdmin = computed(() => role.value === 'admin')
  const isWorkshop = computed(() => role.value === 'workshop')
  const displayName = computed(() => profile.value?.displayName ?? '')
  const phone = computed(() => profile.value?.phone ?? '') // fills in contact fields of forms

  return { user, isLoggedIn, role, isAdmin, isWorkshop, displayName, phone }
}
