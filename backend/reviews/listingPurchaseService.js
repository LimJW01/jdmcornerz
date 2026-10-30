import { supabase } from '@backend/supabaseClient'

// "I bought this": a member tells the seller they bought a part or car, the seller confirms
// (the listing becomes sold) or declines, and a confirmed buyer can rate the seller.
// (The listing_purchases table; the database fills in names and checks every step.)

// Which column holds each kind of listing.
const LISTING_COLUMNS = { part: 'part_listing_id', car: 'car_listing_id' }

const PURCHASE_COLUMNS = 'id, buyer_id, buyer_name, seller_name, status, created_at'

function toListingPurchase(row) {
  return {
    id: row.id,
    buyerId: row.buyer_id,
    buyerName: row.buyer_name,
    sellerName: row.seller_name,
    status: row.status,
    createdAt: row.created_at,
  }
}

// The purchases of one listing the user may see: all of them for the seller, their own for a buyer.
export async function fetchListingPurchases(listingKind, listingId) {
  const { data, error } = await supabase
    .from('listing_purchases')
    .select(PURCHASE_COLUMNS)
    .eq(LISTING_COLUMNS[listingKind], listingId)
    .order('created_at')
  if (error) throw error
  return data.map(toListingPurchase)
}

export async function requestListingPurchase(listingKind, listingId) {
  const { data, error } = await supabase
    .from('listing_purchases')
    .insert({ [LISTING_COLUMNS[listingKind]]: listingId })
    .select(PURCHASE_COLUMNS)
    .single()
  if (error) throw error
  return toListingPurchase(data)
}

export async function withdrawListingPurchase(id) {
  const { error } = await supabase.from('listing_purchases').delete().eq('id', id)
  if (error) throw error
}

// The seller's answer: 'confirmed' or 'declined'.
export async function answerListingPurchase(id, status) {
  const { data, error } = await supabase
    .from('listing_purchases')
    .update({ status })
    .eq('id', id)
    .select(PURCHASE_COLUMNS)
    .single()
  if (error) throw error
  return toListingPurchase(data)
}
