import { supabase } from '@backend/supabaseClient'
import { reportError } from '@backend/shared/errorReportService'
import { removePhotos } from '@backend/shared/photoService'
import { PHOTO_BUCKETS } from '@backend/shared/storageBuckets'

// Work confirmed by a workshop, for the Car Passport (the passport_entries table). The database
// writes an entry when a workshop completes a booking (see completeBooking in bookingService.js);
// the owner can only choose its car or remove it.

const WAITING_ENTRY_COLUMNS = 'id, car_name, workshop_name, service_date, work_done'

function toWaitingEntry(row) {
  return {
    id: row.id,
    carName: row.car_name,
    workshopName: row.workshop_name,
    serviceDate: row.service_date,
    workDone: row.work_done,
  }
}

// The user's entries that are not in a car's passport yet.
export async function fetchWaitingPassportEntries() {
  const { data, error } = await supabase
    .from('passport_entries')
    .select(WAITING_ENTRY_COLUMNS)
    .is('garage_car_id', null)
    .order('service_date', { ascending: false })
  if (error) throw error
  return data.map(toWaitingEntry)
}

export async function addPassportEntryToCar(id, garageCarId) {
  const { error } = await supabase
    .from('passport_entries')
    .update({ garage_car_id: garageCarId })
    .eq('id', id)
  if (error) throw error
}

export async function deletePassportEntry(id) {
  await removePassportPhotos({ id })
  const { error } = await supabase.from('passport_entries').delete().eq('id', id)
  if (error) throw error
}

// Deletes the photos of the entries that match, e.g. { garage_car_id: 5 }. Do this before the entries
// go: only their owner may delete the photos. Failing is not fatal, so errors are only logged.
export async function removePassportPhotos(match) {
  const { data, error } = await supabase.from('passport_entries').select('photo_paths').match(match)
  if (error) {
    reportError(error, 'passportEntryService: removePassportPhotos')
    return
  }
  await removePhotos(
    PHOTO_BUCKETS.passports,
    data.flatMap((row) => row.photo_paths),
  )
}
