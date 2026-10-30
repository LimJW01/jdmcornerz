// Tells Supabase the site's new address, so login, sign-up and "Forgot password" emails link to it:
// sets the Site URL and adds the domain (with and without www) to the allowed Redirect URLs,
// keeping the ones already there (e.g. http://localhost:5173/** for working on this computer).
//
//   node deploy/configureAuthUrls.mjs jdmcornerz.com
//
// Needs SUPABASE_ACCESS_TOKEN and SUPABASE_PROJECT_REF.

import { apiError, callApi, cleanDomain, fail, log, requireSetting, summary } from './shared.mjs'

const domain = cleanDomain(process.argv[2])
const token = requireSetting('SUPABASE_ACCESS_TOKEN')
const projectRef = requireSetting('SUPABASE_PROJECT_REF')
const AUTH_CONFIG_URL = `https://api.supabase.com/v1/projects/${projectRef}/config/auth`

const current = await callApi(AUTH_CONFIG_URL, token)
if (!current.ok) fail(`Could not read the Supabase login settings: ${apiError(current)}`)

const siteUrl = `https://${domain}`
const wanted = [`https://${domain}/**`, `https://www.${domain}/**`, 'http://localhost:5173/**']
const existing = (current.body.uri_allow_list ?? '')
  .split(',')
  .map((url) => url.trim())
  .filter(Boolean)
const allowList = [...new Set([...existing, ...wanted])]

const result = await callApi(AUTH_CONFIG_URL, token, {
  method: 'PATCH',
  body: { site_url: siteUrl, uri_allow_list: allowList.join(',') },
})
if (!result.ok) fail(`Could not save the Supabase login settings: ${apiError(result)}`)

log(`Site URL: ${siteUrl}`)
log(`Redirect URLs: ${allowList.join(', ')}`)
summary(`✅ Supabase logins: Site URL is now ${siteUrl}; redirect URLs: ${allowList.join(', ')}`)
