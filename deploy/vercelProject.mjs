// Makes sure the Vercel project for the site exists (creates it the first time), and passes its
// ids to the next workflow step, which uploads the built site to it.
//
//   node deploy/vercelProject.mjs
//
// Needs VERCEL_TOKEN.

import {
  apiError,
  callApi,
  fail,
  log,
  output,
  requireSetting,
  summary,
  VERCEL_PROJECT_NAME,
} from './shared.mjs'

const token = requireSetting('VERCEL_TOKEN')

let project = await callApi(`https://api.vercel.com/v9/projects/${VERCEL_PROJECT_NAME}`, token)
if (project.status === 404) {
  log(`Creating the Vercel project "${VERCEL_PROJECT_NAME}" ...`)
  // The site is built by the workflow and uploaded ready-made, so Vercel does not build it.
  project = await callApi('https://api.vercel.com/v10/projects', token, {
    method: 'POST',
    body: { name: VERCEL_PROJECT_NAME, framework: 'vite' },
  })
  if (project.ok) summary(`✅ Vercel: created the project "${VERCEL_PROJECT_NAME}".`)
}
if (!project.ok) fail(`Could not open the Vercel project: ${apiError(project)}`)

output('org_id', project.body.accountId)
output('project_id', project.body.id)
log(`Vercel project: ${VERCEL_PROJECT_NAME}`)
