import { supabase } from '@backend/supabaseClient'

// The problem log. Every unexpected error on the site goes through reportError(), which
//   - prints it in the browser console, labelled with where it happened, and
//   - saves it in the error_reports table, so problems on visitors' devices can be found and
//     fixed later (Admin page > Problem log).
//
//   reportError(err, 'NewCarListingView: handleSubmit')   // "file: function", easy to search for
//
// reportError never throws, and sends at most a few reports per visit, so it can never make a
// problem worse.

const MAX_REPORTS_PER_VISIT = 20
let reportsSent = 0
const alreadyReported = new Set() // the same problem from the same place is sent once

// Database errors carry a code (e.g. 42501 = blocked by a security rule) and a hint: keep them.
function describe(error) {
  if (error?.code || error?.hint || error?.details) {
    return [`code: ${error.code ?? '-'}`, error.details, error.hint].filter(Boolean).join(' | ')
  }
  return error?.stack ?? ''
}

export function reportError(error, source) {
  console.error(`[${source}]`, error)

  const message = String(error?.message ?? error ?? 'Unknown error').slice(0, 500)
  const key = `${source}|${message}`
  if (alreadyReported.has(key) || reportsSent >= MAX_REPORTS_PER_VISIT) return
  alreadyReported.add(key)
  reportsSent += 1

  supabase
    .from('error_reports')
    .insert({
      source: source.slice(0, 120),
      message,
      details: describe(error).slice(0, 2000),
      page: window.location.pathname.slice(0, 300),
      user_agent: navigator.userAgent.slice(0, 300),
    })
    .then(({ error: saveError }) => {
      if (saveError) console.warn('Could not save the problem report.', saveError)
    })
}

// ---------- For the Admin page ----------

export async function fetchErrorReports() {
  const { data, error } = await supabase
    .from('error_reports')
    .select('id, source, message, details, page, user_agent, created_at')
    .order('created_at', { ascending: false })
    .limit(100)
  if (error) throw error
  return data.map((row) => ({
    id: row.id,
    source: row.source,
    message: row.message,
    details: row.details,
    page: row.page,
    userAgent: row.user_agent,
    createdAt: row.created_at,
  }))
}

export async function clearErrorReports() {
  const { error } = await supabase.from('error_reports').delete().gt('id', 0)
  if (error) throw error
}
