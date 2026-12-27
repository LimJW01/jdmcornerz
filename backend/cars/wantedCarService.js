import { supabase } from '@backend/supabaseClient'
import { CAR_LISTING_COLUMNS, toCarListing } from '@backend/cars/carListingService'
import { attachListedBy } from '@backend/shared/memberProfileService'

// Wanted cars: what a member wants to buy (the wanted_cars table). When a matching car is posted,
// the database sends them a notification by itself.

const WANTED_CAR_COLUMNS =
  'id, brand, model, year_from, max_price, max_mileage_km, transmission, state'

// Convert database names (snake_case) to the names used in the rest of the site (camelCase).
function toWantedCar(row) {
  return {
    id: row.id,
    brand: row.brand,
    model: row.model,
    yearFrom: row.year_from,
    maxPrice: row.max_price,
    maxMileageKm: row.max_mileage_km,
    transmission: row.transmission,
    state: row.state,
  }
}

// The cars for sale now that match one wanted car, newest first.
async function fetchMatches(wantedCarId) {
  const { data, error } = await supabase
    .rpc('wanted_car_matches', { wanted_car_id: wantedCarId })
    .select(CAR_LISTING_COLUMNS)
  if (error) throw error
  return attachListedBy(data.map(toCarListing), (car) => car.userId)
}

// The logged-in person's wanted cars, newest first, each with its `matches`. (Other people's are
// hidden by the database.)
export async function fetchWantedCars() {
  const { data, error } = await supabase
    .from('wanted_cars')
    .select(WANTED_CAR_COLUMNS)
    .order('id', { ascending: false })
  if (error) throw error
  return Promise.all(
    data.map(async (row) => ({ ...toWantedCar(row), matches: await fetchMatches(row.id) })),
  )
}

export async function createWantedCar(fields) {
  const { error } = await supabase.from('wanted_cars').insert({
    brand: fields.brand,
    model: fields.model,
    year_from: fields.yearFrom,
    max_price: fields.maxPrice,
    max_mileage_km: fields.maxMileageKm,
    transmission: fields.transmission || null,
    state: fields.state || null,
  })
  if (error) throw error
}

export async function deleteWantedCar(id) {
  const { error } = await supabase.from('wanted_cars').delete().eq('id', id)
  if (error) throw error
}
