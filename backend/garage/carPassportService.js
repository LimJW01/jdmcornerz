import { supabase } from '@backend/supabaseClient'

// The Car Passport of a garage car: what the owner shares (the car_passports table) and the passport
// itself, which the car_passport database function puts together without what is not shared.

// ---------- The passport ----------
// { ownGarageCarId, carName, plateNumber, chassisNumber, ownerName, entries }, or null when there is
// none. ownGarageCarId is only filled in for the owner. The entries are newest first.
async function fetchCarPassport(source) {
  const { data, error } = await supabase.rpc('car_passport', source)
  if (error) throw error
  return data
}

export const fetchOwnCarPassport = (garageCarId) => fetchCarPassport({ own_car_id: garageCarId })
export const fetchSharedCarPassport = (code) => fetchCarPassport({ code })
export const fetchListingCarPassport = (listingId) => fetchCarPassport({ listing_id: listingId })

// ---------- What the owner shares ----------
// A car without a row has not shared anything yet.
export async function fetchPassportSettings(garageCarId) {
  const { data, error } = await supabase
    .from('car_passports')
    .select(
      'plate_number, chassis_number, show_plate, show_chassis, show_owner_name, show_photos, ' +
        'share_code, car_listing_id',
    )
    .eq('garage_car_id', garageCarId)
    .maybeSingle()
  if (error) throw error
  return {
    plateNumber: data?.plate_number ?? '',
    chassisNumber: data?.chassis_number ?? '',
    showPlate: data?.show_plate ?? false,
    showChassis: data?.show_chassis ?? false,
    showOwnerName: data?.show_owner_name ?? false,
    showPhotos: data?.show_photos ?? false,
    shareCode: data?.share_code ?? null,
    carListingId: data?.car_listing_id ?? null,
  }
}

// Changes only the given columns, and makes the row the first time.
async function savePassport(garageCarId, columns) {
  const { error } = await supabase
    .from('car_passports')
    .upsert({ garage_car_id: garageCarId, ...columns })
  if (error) throw error
}

export const savePassportSettings = (garageCarId, settings) =>
  savePassport(garageCarId, {
    plate_number: settings.plateNumber,
    chassis_number: settings.chassisNumber,
    show_plate: settings.showPlate,
    show_chassis: settings.showChassis,
    show_owner_name: settings.showOwnerName,
    show_photos: settings.showPhotos,
  })

// Every new link has a new code, so an old one never works again.
export async function startSharingPassport(garageCarId) {
  const shareCode = crypto.randomUUID()
  await savePassport(garageCarId, { share_code: shareCode })
  return shareCode
}

export const stopSharingPassport = (garageCarId) => savePassport(garageCarId, { share_code: null })

export const attachPassportToListing = (garageCarId, listingId) =>
  savePassport(garageCarId, { car_listing_id: listingId })

export const detachPassportFromListing = (garageCarId) =>
  savePassport(garageCarId, { car_listing_id: null })

// Moves the car and its passport to the buyer the seller confirmed for the listing.
export async function handOverCarPassport(listingId) {
  const { error } = await supabase.rpc('hand_over_car_passport', { listing_id: listingId })
  if (error) throw error
}
