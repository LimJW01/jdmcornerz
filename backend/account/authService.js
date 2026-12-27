import { supabase } from '@backend/supabaseClient'
import { PHOTO_BUCKETS } from '@backend/shared/storageBuckets'
import { removePassportPhotos } from '@backend/garage/passportEntryService'
import { removeAllPhotosOf } from '@backend/shared/photoService'

// Creates an account. If the project asks users to confirm their email first,
// no session exists yet and `needsEmailConfirmation` is true.
export async function signUp({ email, password, displayName }) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { display_name: displayName } },
  })
  if (error) throw error
  return { needsEmailConfirmation: !data.session }
}

export async function signIn({ email, password }) {
  const { error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw error
}

export async function signOut() {
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}

// The login account (id, email) of the person using this browser, or null.
export async function fetchLoggedInUser() {
  const { data } = await supabase.auth.getSession()
  return data.session?.user ?? null
}

// Calls onChange(user or null) after every login and logout.
export function watchLoggedInUser(onChange) {
  supabase.auth.onAuthStateChange((_event, session) => onChange(session?.user ?? null))
}

// Emails a link to choose a new password. The link opens the Reset password page, logged in.
// (Supabase only allows links back to addresses listed under Auth > URL Configuration.)
export async function requestPasswordReset(email) {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/reset-password`,
  })
  if (error) throw error
}

// Emails a one-time link that logs the person in without a password, then opens `redirectPath`.
// Only for existing accounts (it never creates a new one).
export async function sendLoginLink(email, redirectPath) {
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { shouldCreateUser: false, emailRedirectTo: window.location.origin + redirectPath },
  })
  if (error) throw error
}

export async function changePassword(newPassword) {
  const { error } = await supabase.auth.updateUser({ password: newPassword })
  if (error) throw error
}

// Deletes the logged-in person's account for good: first their listing photos, then the account
// itself (the database removes everything else they made with it), then logs them out.
export async function deleteAccount(userId) {
  await removePassportPhotos({ user_id: userId })
  for (const bucket of Object.values(PHOTO_BUCKETS)) {
    await removeAllPhotosOf(bucket, userId)
  }
  const { error } = await supabase.rpc('delete_my_account')
  if (error) throw error
  await supabase.auth.signOut({ scope: 'local' })
}
