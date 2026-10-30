// Opens the live site like a visitor would and checks it really works:
// the home page, a page opened directly by its address, and the connection to the database.
//
//   node deploy/checkLiveSite.mjs https://jdm-cornerz.vercel.app [jdmcornerz.com]
//
// The Vercel address must work. The own domain (optional) is only reported, because a new domain
// can take a few hours to start working.
// Needs VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY (the same public values as the site).

import { cleanDomain, fail, log, requireSetting, summary } from './shared.mjs'

const [mainAddress, domain] = process.argv.slice(2)
if (!mainAddress) fail('Give the address to check, e.g. https://jdm-cornerz.vercel.app')
const extraAddresses = domain?.trim() ? [`https://${cleanDomain(domain)}`] : []

// Pages to open on each address; each must be the website (it contains the app's mount point).
const PAGES = ['/', '/workshops', '/parts', '/about']

async function checkAddress(address) {
  const problems = []
  for (const page of PAGES) {
    try {
      const response = await fetch(new URL(page, address), { redirect: 'follow' })
      const html = await response.text()
      if (!response.ok) problems.push(`${page} answered ${response.status}`)
      else if (!html.includes('id="app"')) problems.push(`${page} is not the JDM Cornerz site`)
    } catch (error) {
      problems.push(`${page} could not be opened (${error.cause?.code ?? error.message})`)
    }
  }
  return problems
}

// The database answers with the public key (what every visitor's browser does).
async function checkDatabase() {
  const url = requireSetting('VITE_SUPABASE_URL')
  const key = requireSetting('VITE_SUPABASE_PUBLISHABLE_KEY')
  const response = await fetch(`${url}/rest/v1/workshops?select=id&limit=1`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` },
  })
  return response.ok ? [] : [`the database answered ${response.status}`]
}

const mainProblems = [...(await checkAddress(mainAddress)), ...(await checkDatabase())]
if (mainProblems.length) fail(`${mainAddress} does not work yet: ${mainProblems.join('; ')}`)
log(`${mainAddress} works.`)
summary(`✅ Live check: ${mainAddress} opens, its pages load and it reaches the database.`)

for (const address of extraAddresses) {
  const problems = await checkAddress(address)
  if (problems.length) {
    log(`${address} does not work yet: ${problems.join('; ')}`)
    summary(
      `⏳ ${address} does not open yet (${problems[0]}). That is normal for a few hours after ` +
        'adding the DNS records. Press the button again later to check.',
    )
  } else {
    log(`${address} works.`)
    summary(`✅ Live check: ${address} works.`)
  }
}
