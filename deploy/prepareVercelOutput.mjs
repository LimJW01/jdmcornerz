// Packs the built site (dist/, from "npm run build") into the folder layout Vercel uploads
// ready-made (.vercel/output). Any address that is not a file, e.g. /cars/5, gets index.html so
// the website can show that page (the same rule as vercel.json and frontend/public/_redirects).
//
//   npm run build && node deploy/prepareVercelOutput.mjs

import fs from 'node:fs'
import path from 'node:path'
import { fail, log } from './shared.mjs'

const root = path.join(import.meta.dirname, '..')
const built = path.join(root, 'dist')
const target = path.join(root, '.vercel', 'output')

// The security headers every page is sent with are written once, in vercel.json.
const vercelSettings = JSON.parse(fs.readFileSync(path.join(root, 'vercel.json'), 'utf8'))
const securityHeaders = Object.fromEntries(
  vercelSettings.headers[0].headers.map(({ key, value }) => [key.toLowerCase(), value]),
)

if (!fs.existsSync(path.join(built, 'index.html')))
  fail('dist/ is empty: run "npm run build" first.')

fs.rmSync(target, { recursive: true, force: true })
fs.cpSync(built, path.join(target, 'static'), { recursive: true })
fs.writeFileSync(
  path.join(target, 'config.json'),
  JSON.stringify(
    {
      version: 3,
      routes: [
        { src: '/(.*)', headers: securityHeaders, continue: true },
        // Built files never change their name, so browsers may keep them for a year.
        {
          src: '/assets/(.*)',
          headers: { 'cache-control': 'public, max-age=31536000, immutable' },
          continue: true,
        },
        { handle: 'filesystem' },
        // A built file from an older version is really gone: say so instead of sending the page.
        { src: '/assets/(.*)', status: 404 },
        { src: '/(.*)', dest: '/index.html' },
      ],
    },
    null,
    2,
  ),
)
// Tells the Vercel uploader this build is for the live (production) site.
fs.writeFileSync(
  path.join(target, 'builds.json'),
  JSON.stringify({ target: 'production', builds: [] }, null, 2),
)
log('Ready to upload: .vercel/output')
