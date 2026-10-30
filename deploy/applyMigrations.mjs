// Runs the database migrations (database/migrations/*.sql) that the live Supabase project has not
// had yet, oldest first, each one all-or-nothing. Which ones have run is recorded in
// supabase_migrations.schema_migrations, the same table the Supabase command-line tool uses.
//
//   node deploy/applyMigrations.mjs              run the new migrations
//   node deploy/applyMigrations.mjs --baseline   only record every migration as already run
//                                                (once, for a project set up by hand in the
//                                                SQL Editor, so nothing is run twice)
//   node deploy/applyMigrations.mjs --list       only list the migrations, no database needed
//
// Needs SUPABASE_ACCESS_TOKEN and SUPABASE_PROJECT_REF. It uses Supabase's Management API, so the
// database password is never needed.

import fs from 'node:fs'
import path from 'node:path'
import { apiError, callApi, fail, log, requireSetting, summary } from './shared.mjs'

const MIGRATIONS_FOLDER = path.join(import.meta.dirname, '..', 'database', 'migrations')
const FILE_NAME = /^(\d{14})_([a-z0-9_]+)\.sql$/ // e.g. 20261107000000_add_reviews_to_every_feature.sql

const mode = process.argv[2] ?? 'apply'

// The migration files, oldest first: [{ version, name, file }]
function readMigrationFiles() {
  return fs
    .readdirSync(MIGRATIONS_FOLDER)
    .filter((file) => file.endsWith('.sql'))
    .sort()
    .map((file) => {
      const match = FILE_NAME.exec(file)
      if (!match) fail(`${file}: migration names must look like 20261107000000_what_it_does.sql`)
      return { version: match[1], name: match[2], file }
    })
}

const migrations = readMigrationFiles()

if (mode === '--list') {
  migrations.forEach((m) => log(`${m.version}  ${m.name}`))
  log(`${migrations.length} migrations`)
  process.exit(0)
}

const token = requireSetting('SUPABASE_ACCESS_TOKEN')
const projectRef = requireSetting('SUPABASE_PROJECT_REF')
const QUERY_URL = `https://api.supabase.com/v1/projects/${projectRef}/database/query`

async function runSql(query) {
  const result = await callApi(QUERY_URL, token, { method: 'POST', body: { query } })
  if (!result.ok) throw new Error(apiError(result))
  return result.body
}

// The bookkeeping table (created the same way the Supabase command-line tool creates it).
await runSql(`
  create schema if not exists supabase_migrations;
  create table if not exists supabase_migrations.schema_migrations (
    version text not null primary key,
    statements text[],
    name text
  );`)

const applied = new Set(
  (await runSql('select version from supabase_migrations.schema_migrations')).map((r) => r.version),
)

// Records one migration as run. Version and name are checked by FILE_NAME, so they are safe here.
const recordSql = (m) =>
  `insert into supabase_migrations.schema_migrations (version, name) ` +
  `values ('${m.version}', '${m.name}') on conflict (version) do nothing;`

if (mode === '--baseline') {
  const missing = migrations.filter((m) => !applied.has(m.version))
  await runSql(missing.map(recordSql).join('\n') || 'select 1')
  log(`Recorded ${missing.length} migrations as already run. Nothing was changed in the tables.`)
  summary(`✅ Database: recorded ${missing.length} migrations as already run (nothing re-run).`)
  process.exit(0)
}

// A database built by hand (the tables are there) but never recorded: running everything again
// would fail half-way, so stop and explain instead.
if (applied.size === 0) {
  const [{ built }] = await runSql(`select to_regclass('public.profiles') is not null as built`)
  if (built) {
    fail(
      'This database already has the tables, but no record of which migrations ran (they were run ' +
        'by hand in the SQL Editor). Press "Go live" once with "Database already set up by hand" ' +
        'ticked, so they are recorded instead of run again.',
    )
  }
}

const pending = migrations.filter((m) => !applied.has(m.version))
if (!pending.length) {
  log('The database is up to date.')
  summary('✅ Database: already up to date.')
  process.exit(0)
}

for (const migration of pending) {
  const sql = fs.readFileSync(path.join(MIGRATIONS_FOLDER, migration.file), 'utf8')
  log(`Running ${migration.file} ...`)
  try {
    // All-or-nothing: if any line fails, nothing from this migration is kept.
    await runSql(`begin;\n${sql}\n;\n${recordSql(migration)}\ncommit;`)
  } catch (error) {
    await runSql('rollback;').catch(() => {})
    fail(
      `${migration.file} failed and was undone: ${error.message}. ` +
        'The migrations before it were kept. Fix the problem, push, and run again.',
    )
  }
  summary(`✅ Database: ran \`${migration.file}\``)
}
log(`Ran ${pending.length} new migration${pending.length === 1 ? '' : 's'}.`)
