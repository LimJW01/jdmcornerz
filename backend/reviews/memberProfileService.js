import { supabase } from '@backend/supabaseClient'

// The public card of the members who list things: name, account type, when they joined and
// their seller rating (the member_profiles database function).

function toMemberProfile(row) {
  return {
    id: row.id,
    name: row.display_name,
    role: row.role,
    memberSince: row.member_since,
    sellerRating: row.seller_rating,
    sellerReviewCount: row.seller_review_count,
  }
}

// Adds `listedBy` (the member's card, or null) to each item, looked up by `memberIdOf(item)`.
// One request for the whole list.
export async function attachListedBy(items, memberIdOf) {
  const ids = [...new Set(items.map(memberIdOf).filter(Boolean))]
  if (!ids.length) return items.map((item) => ({ ...item, listedBy: null }))
  const { data, error } = await supabase.rpc('member_profiles', { member_ids: ids })
  if (error) throw error
  const byId = new Map(data.map((row) => [row.id, toMemberProfile(row)]))
  return items.map((item) => ({ ...item, listedBy: byId.get(memberIdOf(item)) ?? null }))
}
