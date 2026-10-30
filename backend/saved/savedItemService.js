import { supabase } from '@backend/supabaseClient'
import { CAR_LISTING_COLUMNS, toCarListing } from '@backend/cars/carListingService'
import { CAR_MEET_COLUMNS, toCarMeet } from '@backend/meets/carMeetService'
import { PART_LISTING_COLUMNS, toPartListing } from '@backend/parts/partListingService'

// Saved items: the cars, parts and meets a person put a heart on.
// `kind` says what was saved; each kind is one column of the saved_items table.
export const SAVED_ITEM_KINDS = {
  carListing: 'car_listing_id',
  partListing: 'part_listing_id',
  carMeet: 'car_meet_id',
}

// Every saved thing as "kind:id" (e.g. "car_listing_id:12"), to quickly show which hearts are on.
export async function fetchSavedKeys(userId) {
  const { data, error } = await supabase
    .from('saved_items')
    .select(Object.values(SAVED_ITEM_KINDS).join(', '))
    .eq('user_id', userId)
  if (error) throw error
  return data.flatMap((row) =>
    Object.values(SAVED_ITEM_KINDS)
      .filter((kind) => row[kind] !== null)
      .map((kind) => `${kind}:${row[kind]}`),
  )
}

export async function saveItem(kind, id) {
  const { error } = await supabase.from('saved_items').insert({ [kind]: id })
  if (error) throw error
}

export async function unsaveItem(userId, kind, id) {
  const { error } = await supabase.from('saved_items').delete().eq('user_id', userId).eq(kind, id)
  if (error) throw error
}

// The saved things themselves, newest saved first, for the Saved page.
// Things that are no longer shown to visitors (sold or expired listings) are left out.
export async function fetchSavedItems(userId) {
  const { data, error } = await supabase
    .from('saved_items')
    .select(
      `car_listings(${CAR_LISTING_COLUMNS}), part_listings(${PART_LISTING_COLUMNS}), ` +
        `car_meets(${CAR_MEET_COLUMNS})`,
    )
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
  if (error) throw error
  return {
    cars: data.filter((row) => row.car_listings).map((row) => toCarListing(row.car_listings)),
    parts: data.filter((row) => row.part_listings).map((row) => toPartListing(row.part_listings)),
    meets: data.filter((row) => row.car_meets).map((row) => toCarMeet(row.car_meets)),
  }
}
