import { supabase } from '@/lib/supabase'

// Photos for car and part listings, kept in Supabase Storage.
// `bucket` is one of PHOTO_BUCKETS in constants/photos.js.

const EXTENSIONS = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }

// Uploads photos into the user's own folder and returns their file names.
// Each file gets a random name so two people's photos can never clash.
export async function uploadPhotos(bucket, userId, files) {
  const uploaded = []
  try {
    for (const file of files) {
      const path = `${userId}/${crypto.randomUUID()}.${EXTENSIONS[file.type]}`
      const { error } = await supabase.storage.from(bucket).upload(path, file, {
        contentType: file.type,
        cacheControl: '31536000',
      })
      if (error) throw error
      uploaded.push(path)
    }
  } catch (err) {
    await removePhotos(bucket, uploaded) // do not leave half-uploaded photos behind
    throw err
  }
  return uploaded
}

// Deletes photos. Failing to delete is not fatal, so errors are only logged.
export async function removePhotos(bucket, paths) {
  if (!paths.length) return
  const { error } = await supabase.storage.from(bucket).remove(paths)
  if (error) console.error(error)
}

// The web address where a stored photo can be shown.
export function getPhotoUrl(bucket, path) {
  return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl
}
