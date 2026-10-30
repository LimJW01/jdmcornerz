import { supabase } from '@backend/supabaseClient'
import { reportError } from '@backend/shared/errorReportService'

// Photos for car and part listings, kept in Supabase Storage.
// `bucket` is one of PHOTO_BUCKETS in backend/shared/storageBuckets.js.
// A listing's photos are a list where each one is either already stored (its path, a string)
// or newly chosen by the seller (a File). The first photo is the cover.

const EXTENSIONS = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }

// Uploads files into the user's own folder and returns their paths.
// Each file gets a random name so two people's photos can never clash.
async function uploadPhotos(bucket, userId, files) {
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

// Saves a listing together with its photos:
//   1. uploads the new photos and works out every photo's path, in the seller's order
//   2. runs `save(paths)`, which writes the listing to the database
//   3. tidies up: if saving failed, the new uploads are removed again;
//      if it worked, photos that were taken out of the listing are removed
// `previousPaths` are the listing's photos before this change ([] for a new listing).
// Returns whatever `save` returns (e.g. the new listing's id).
export async function saveWithPhotos(bucket, userId, photos, previousPaths, save) {
  const uploaded = await uploadPhotos(
    bucket,
    userId,
    photos.filter((photo) => typeof photo !== 'string'),
  )
  let next = 0
  const paths = photos.map((photo) => (typeof photo === 'string' ? photo : uploaded[next++]))

  let result
  try {
    result = await save(paths)
  } catch (err) {
    await removePhotos(bucket, uploaded)
    throw err
  }
  await removePhotos(
    bucket,
    previousPaths.filter((path) => !paths.includes(path)),
  )
  return result
}

// Deletes photos. Failing to delete is not fatal, so errors are only logged.
export async function removePhotos(bucket, paths) {
  if (!paths.length) return
  const { error } = await supabase.storage.from(bucket).remove(paths)
  if (error) reportError(error, 'photoService: removePhotos')
}

// Deletes every photo in a user's own folder (used when they delete their account).
export async function removeAllPhotosOf(bucket, userId) {
  const { data, error } = await supabase.storage.from(bucket).list(userId, { limit: 1000 })
  if (error) throw error
  await removePhotos(
    bucket,
    data.map((file) => `${userId}/${file.name}`),
  )
}

// The web address where a stored photo can be shown.
export function getPhotoUrl(bucket, path) {
  return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl
}
