// Shared helpers for the deploy scripts (run by GitHub Actions, see .github/workflows/).
// Nothing here is part of the website. Requires Node 22 or newer (for the built-in fetch).

import fs from 'node:fs'

// The Vercel project that serves the live site.
export const VERCEL_PROJECT_NAME = 'jdm-cornerz'

// A setting from the repository's secrets (on GitHub) or from .env.local (on this computer),
// or stop with a clear message.
export function requireSetting(name) {
  const value = process.env[name]?.trim()
  if (!value) {
    fail(
      `The setting ${name} is missing. On GitHub: the repository > Settings > Secrets and ` +
        'variables > Actions > New repository secret. On this computer: add it to .env.local. ' +
        'See docs/GOING_LIVE.md.',
    )
  }
  return value
}

// A domain such as "jdmcornerz.com", without https:// or a trailing slash.
export function cleanDomain(text) {
  const domain = String(text ?? '')
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/\/.*$/, '')
    .replace(/^www\./, '')
  if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(domain)) {
    fail(`"${text}" is not a domain. Type it like jdmcornerz.com (no https://, no www).`)
  }
  return domain
}

export function log(message) {
  console.log(message)
}

// Adds a line to the run's summary page in GitHub (the page shown after pressing the button).
export function summary(markdown) {
  if (process.env.GITHUB_STEP_SUMMARY) {
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${markdown}\n`)
  }
}

// Passes a value to the next steps of the workflow.
export function output(name, value) {
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `${name}=${value}\n`)
}

export function fail(message) {
  console.error(`::error::${message}`)
  summary(`❌ ${message}`)
  process.exit(1)
}

// Calls a JSON web API with a token. Returns { status, ok, body }; never prints the token.
export async function callApi(url, token, { method = 'GET', body } = {}) {
  const request = { method, headers: { Authorization: `Bearer ${token}` } }
  if (body !== undefined) {
    request.headers['Content-Type'] = 'application/json'
    request.body = JSON.stringify(body)
  }
  const response = await fetch(url, request)
  const text = await response.text()
  let parsed = text
  try {
    parsed = text ? JSON.parse(text) : null
  } catch {
    // Not JSON: keep the text, for the error message.
  }
  return { status: response.status, ok: response.ok, body: parsed }
}

// The error text an API sent back, kept short.
export function apiError(result) {
  const message = result.body?.error?.message ?? result.body?.message ?? result.body
  return `${result.status} ${typeof message === 'string' ? message : JSON.stringify(message)}`.slice(
    0,
    500,
  )
}
