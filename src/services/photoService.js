import { supabase } from '@/lib/supabase'

const BUCKET = 'car-photos'

const EXTENSIONS = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }

// Uploads photos into the user's own folder and returns their file names.
// Each file gets a random name so two people's photos can never clash.
export async function uploadPhotos(userId, files) {
  const uploaded = []
  try {
    for (const file of files) {
      const path = `${userId}/${crypto.randomUUID()}.${EXTENSIONS[file.type]}`
      const { error } = await supabase.storage.from(BUCKET).upload(path, file, {
        contentType: file.type,
        cacheControl: '31536000',
      })
      if (error) throw error
      uploaded.push(path)
    }
  } catch (err) {
    await removePhotos(uploaded) // do not leave half-uploaded photos behind
    throw err
  }
  return uploaded
}

// Deletes photos. Failing to delete is not fatal, so errors are only logged.
export async function removePhotos(paths) {
  if (!paths.length) return
  const { error } = await supabase.storage.from(BUCKET).remove(paths)
  if (error) console.error(error)
}

// The web address where a stored photo can be shown.
export function getPhotoUrl(path) {
  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl
}
