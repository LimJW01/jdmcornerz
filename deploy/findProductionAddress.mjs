// Finds the site's permanent Vercel address (e.g. https://jdm-cornerz.vercel.app) from a new
// deployment, and passes it to the next workflow step. (Each deployment also gets its own long
// address, but Vercel keeps those private, so visitors and checks use this one.)
//
//   node deploy/findProductionAddress.mjs https://jdm-cornerz-abc123.vercel.app
//
// Needs VERCEL_TOKEN.

import { apiError, callApi, fail, log, output, requireSetting } from './shared.mjs'

const deploymentUrl = process.argv[2]?.trim()
if (!deploymentUrl) fail('Give the new deployment address.')
const token = requireSetting('VERCEL_TOKEN')

const host = new URL(deploymentUrl.startsWith('http') ? deploymentUrl : `https://${deploymentUrl}`)
  .host
const deployment = await callApi(`https://api.vercel.com/v13/deployments/${host}`, token)
if (!deployment.ok) fail(`Could not read the new deployment: ${apiError(deployment)}`)

const aliases = deployment.body.alias ?? []
const address = aliases.find((alias) => alias.endsWith('.vercel.app')) ?? aliases[0] ?? host
output('address', `https://${address}`)
log(`Permanent address: https://${address}`)
