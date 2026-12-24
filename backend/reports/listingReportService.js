import { supabase } from '@backend/supabaseClient'
import {
  CAR_LISTING_COLUMNS,
  deleteCarListing,
  toCarListing,
} from '@backend/cars/carListingService'
import { CAR_MEET_COLUMNS, deleteCarMeet, toCarMeet } from '@backend/meets/carMeetService'
import {
  PART_LISTING_COLUMNS,
  deletePartListing,
  toPartListing,
} from '@backend/parts/partListingService'
import { RENTAL_CAR_COLUMNS, deleteRentalCar, toRentalCar } from '@backend/rentals/rentalCarService'

// Reports of suspicious listings (the listing_reports table). Each report is about one thing of
// one kind: a car for sale, a part, a car for rent or a meet. Members report, admins handle them.
const KINDS = {
  car: {
    column: 'car_listing_id',
    table: 'car_listings',
    columns: CAR_LISTING_COLUMNS,
    toItem: toCarListing,
    remove: deleteCarListing,
  },
  part: {
    column: 'part_listing_id',
    table: 'part_listings',
    columns: PART_LISTING_COLUMNS,
    toItem: toPartListing,
    remove: deletePartListing,
  },
  rental: {
    column: 'rental_car_id',
    table: 'rental_cars',
    columns: RENTAL_CAR_COLUMNS,
    toItem: toRentalCar,
    remove: deleteRentalCar,
  },
  meet: {
    column: 'car_meet_id',
    table: 'car_meets',
    columns: CAR_MEET_COLUMNS,
    toItem: toCarMeet,
    remove: (meet) => deleteCarMeet(meet.id),
  },
}

// Postgres's code for "this row already exists": the person reported the same thing before.
const ALREADY_EXISTS_CODE = '23505'

// Returns false when this person already reported it (nothing is sent twice).
export async function reportListing({ kind, itemId, reason, details }) {
  const { error } = await supabase
    .from('listing_reports')
    .insert({ [KINDS[kind].column]: itemId, reason, details })
  if (error?.code === ALREADY_EXISTS_CODE) return false
  if (error) throw error
  return true
}

// ---------- For admins ----------

// Every report, newest first, with the reported thing (`item`).
export async function fetchListingReports() {
  const items = Object.values(KINDS).map(({ table, columns }) => `${table}(${columns})`)
  const { data, error } = await supabase
    .from('listing_reports')
    .select(`id, reason, details, created_at, ${items.join(', ')}`)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data.map((row) => {
    const [kind, { table, toItem }] = Object.entries(KINDS).find(([, k]) => row[k.table])
    return {
      id: row.id,
      kind,
      item: toItem(row[table]),
      reason: row.reason,
      details: row.details,
      createdAt: row.created_at,
    }
  })
}

// Removes the reported thing for everyone; its reports go with it.
export function removeReportedItem(report) {
  return KINDS[report.kind].remove(report.item)
}

// Closes a report without removing anything (e.g. the report was a mistake).
export async function dismissListingReport(id) {
  const { error } = await supabase.from('listing_reports').delete().eq('id', id)
  if (error) throw error
}
