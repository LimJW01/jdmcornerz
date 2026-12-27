import { supabase } from '@backend/supabaseClient'
import { saveWithPhotos } from '@backend/shared/photoService'
import { PHOTO_BUCKETS } from '@backend/shared/storageBuckets'

// Jobs owners want a price for, with the quotes workshops sent (workshopQuoteService.js writes
// those). An owner gets every quote for their job, a workshop only its own.
const QUOTE_REQUEST_COLUMNS =
  'id, user_id, car_name, brand, state, problem, photo_paths, status, expires_at, created_at, ' +
  'workshop_quotes(id, workshop_id, price, message, chosen, ' +
  'workshops(name, area, state, rating, review_count, verified))'

// Convert database names (snake_case) to the names used in the rest of the site (camelCase).
function toQuote(row) {
  return {
    id: row.id,
    workshopId: row.workshop_id,
    price: row.price,
    message: row.message,
    chosen: row.chosen,
    workshop: {
      name: row.workshops.name,
      area: row.workshops.area,
      state: row.workshops.state,
      rating: row.workshops.rating,
      reviewCount: row.workshops.review_count,
      verified: row.workshops.verified,
    },
  }
}

function toQuoteRequest(row) {
  return {
    id: row.id,
    carName: row.car_name,
    brand: row.brand,
    state: row.state,
    problem: row.problem,
    photoPaths: row.photo_paths,
    status: row.status,
    expiresAt: row.expires_at,
    createdAt: row.created_at,
    quotes: row.workshop_quotes.map(toQuote).sort((a, b) => a.price - b.price), // cheapest first
  }
}

// ---------- Reading ----------

// The user's own requests, newest first.
export async function fetchMyQuoteRequests(userId) {
  const { data, error } = await supabase
    .from('quote_requests')
    .select(QUOTE_REQUEST_COLUMNS)
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data.map(toQuoteRequest)
}

// For a workshop's manager: the open requests of others and the ones their workshop quoted,
// newest first.
export async function fetchQuoteRequestsForWorkshop(managerId) {
  const { data, error } = await supabase
    .from('quote_requests')
    .select(QUOTE_REQUEST_COLUMNS)
    .neq('user_id', managerId)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data.map(toQuoteRequest)
}

export async function fetchQuoteRequestById(id) {
  const { data, error } = await supabase
    .from('quote_requests')
    .select(QUOTE_REQUEST_COLUMNS)
    .eq('id', id)
    .maybeSingle()
  if (error) throw error
  return data && toQuoteRequest(data)
}

// ---------- Creating, closing ----------

// `photos`: the photos in order, see saveWithPhotos in photoService.js.
export function createQuoteRequest(userId, fields, photos) {
  return saveWithPhotos(PHOTO_BUCKETS.cars, userId, photos, [], async (photoPaths) => {
    const { error } = await supabase.from('quote_requests').insert({
      car_name: fields.carName,
      brand: fields.brand,
      state: fields.state,
      problem: fields.problem,
      photo_paths: photoPaths,
    })
    if (error) throw error
  })
}

export async function closeQuoteRequest(id) {
  const { error } = await supabase.from('quote_requests').update({ status: 'closed' }).eq('id', id)
  if (error) throw error
}
