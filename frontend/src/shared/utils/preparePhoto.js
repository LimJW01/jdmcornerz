import { MAX_PHOTO_SIDE } from '@/shared/constants/photos'

const JPEG_QUALITY = 0.85

// Turns a chosen photo into a JPEG of at most MAX_PHOTO_SIDE pixels, so a 10 MB phone photo becomes
// a few hundred KB: quick to upload and to look at. Drawing it again also leaves out what the phone
// hid inside the file, such as the place where the photo was taken.
// Throws when the file is not a photo the browser can read.
export async function preparePhoto(file) {
  const image = await createImageBitmap(file)
  const scale = Math.min(1, MAX_PHOTO_SIDE / Math.max(image.width, image.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(image.width * scale)
  canvas.height = Math.round(image.height * scale)

  const context = canvas.getContext('2d')
  context.fillStyle = '#fff' // see-through parts of a PNG become white instead of black
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.drawImage(image, 0, 0, canvas.width, canvas.height)
  image.close()

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', JPEG_QUALITY))
  return new File([blob], file.name, { type: 'image/jpeg' })
}
