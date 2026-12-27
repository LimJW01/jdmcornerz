import { supabase } from '@backend/supabaseClient'

// The quotes a workshop sends for quote requests. They are read together with their request, see
// quoteRequestService.js.

export async function createWorkshopQuote(quoteRequestId, workshopId, { price, message }) {
  const { error } = await supabase
    .from('workshop_quotes')
    .insert({ quote_request_id: quoteRequestId, workshop_id: workshopId, price, message })
  if (error) throw error
}

export async function updateWorkshopQuote(id, { price, message }) {
  const { error } = await supabase.from('workshop_quotes').update({ price, message }).eq('id', id)
  if (error) throw error
}

export async function withdrawWorkshopQuote(id) {
  const { error } = await supabase.from('workshop_quotes').delete().eq('id', id)
  if (error) throw error
}
