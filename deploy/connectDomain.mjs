// Connects the domain to the Vercel project: the main address (jdmcornerz.com) and www, which
// forwards to it. Then shows the DNS records to add at the shop where the domain was bought,
// or says the domain already works.
//
//   node deploy/connectDomain.mjs jdmcornerz.com
//
// Needs VERCEL_TOKEN. Running it again is safe: domains already connected are left as they are.

import {
  apiError,
  callApi,
  cleanDomain,
  fail,
  log,
  requireSetting,
  summary,
  VERCEL_PROJECT_NAME,
} from './shared.mjs'

const domain = cleanDomain(process.argv[2])
const token = requireSetting('VERCEL_TOKEN')
const PROJECT_DOMAINS_URL = `https://api.vercel.com/v10/projects/${VERCEL_PROJECT_NAME}/domains`

// Adds a domain to the project; one that is already there is simply read back.
async function addDomain(body) {
  const added = await callApi(PROJECT_DOMAINS_URL, token, { method: 'POST', body })
  const current = await callApi(
    `https://api.vercel.com/v9/projects/${VERCEL_PROJECT_NAME}/domains/${body.name}`,
    token,
  )
  if (!current.ok) fail(`Could not add ${body.name} in Vercel: ${apiError(added)}`)
  return current.body
}

const main = await addDomain({ name: domain })
const www = await addDomain({ name: `www.${domain}`, redirect: domain, redirectStatusCode: 308 })

// Vercel asks for a TXT record first when the domain was used on another Vercel account before.
const verification = [main, www].flatMap((d) =>
  d?.verified === false ? (d.verification ?? []) : [],
)

// Whether the DNS records already point at Vercel, and which values Vercel wants.
const config = await callApi(`https://api.vercel.com/v6/domains/${domain}/config`, token)
const wwwConfig = await callApi(`https://api.vercel.com/v6/domains/www.${domain}/config`, token)
const recommendedA =
  config.body?.recommendedIPv4?.find((r) => r.rank === 1)?.value?.[0] ?? '76.76.21.21'
const recommendedCname =
  wwwConfig.body?.recommendedCNAME?.find((r) => r.rank === 1)?.value ?? 'cname.vercel-dns.com'
const working =
  config.ok && !config.body.misconfigured && wwwConfig.ok && !wwwConfig.body.misconfigured

const rows = [
  ['A', '@', recommendedA],
  ['CNAME', 'www', recommendedCname.replace(/\.$/, '')],
  ...verification.map((v) => [v.type, v.domain.replace(`.${domain}`, ''), v.value]),
]

if (working && !verification.length) {
  log(`${domain} already points at the site.`)
  summary(
    `✅ Domain: ${domain} and www.${domain} point at the site. HTTPS is switched on by Vercel.`,
  )
} else {
  log(`Add these DNS records at the shop where you bought ${domain}:`)
  rows.forEach((row) => log(`  ${row.join('   ')}`))
  summary(
    [
      `⏳ Domain: ${domain} is connected in Vercel. **One thing left for you:** log in where you`,
      `bought the domain, open its **DNS** settings, and add these records (edit an existing \`A\``,
      'for `@` or `CNAME` for `www` instead of adding a second one):',
      '',
      '| Type | Name / Host | Value / Points to |',
      '|---|---|---|',
      ...rows.map((row) => `| \`${row[0]}\` | \`${row[1]}\` | \`${row[2]}\` |`),
      '',
      'It can take minutes to a few hours to start working. Then press the button again: this',
      'line turns green when the domain works.',
    ].join('\n'),
  )
}
