# Adding a feature

Every feature is built the same way, in one module folder on each side (`frontend/src/modules/<module>/`
and `backend/<module>/`, with the tables in `database/migrations/`), so a new one fits in without anyone
having to learn something new. Car meets (`car_meets`) are a good example to copy.

## The steps

1. **Database**: add `database/migrations/YYYYMMDDHHMMSS_create_<things>.sql` with the table, its
   indexes, row level security policies and a `comment on table` describing it.
   Never change a migration that has already been run; add a new one. Run it in the SQL Editor,
   or with `npm run db:migrate` once the Go live setup is done (then pushing also runs it on the
   live site; see GOING_LIVE.md).
2. **Service**: `backend/<module>/<thing>Service.js`, the only file that reads and writes the table.
   It has one `<THING>_COLUMNS` list and one `to<Thing>()` function that turns database names
   (`snake_case`) into site names (`camelCase`).
3. **Fixed choices** (types, statuses, sort orders): `frontend/src/modules/<module>/constants/<feature>.js`.
4. **Pieces of the page**: `frontend/src/modules/<module>/components/` (e.g. `<Thing>Card.vue`, `<Thing>Form.vue`).
   Use the shared pieces in `frontend/src/shared/components/` (`BaseButton`, `BaseSelect`, `BaseDatePicker`,
   `EmptyState`, `LoadingSkeleton`, `ResultsBar`...) instead of making new ones.
   A long form starts with `<FormProgress noun="..." />` and groups its fields into numbered
   `<FormSection>` steps; both work out what is filled in from the fields' `required` rules.
5. **Pages**: `frontend/src/modules/<module>/views/`, one file per page, ending in `View`
   (`<Things>View`, `<Thing>DetailView`, `New<Thing>View`, `Edit<Thing>View`).
6. **Addresses**: add the routes in `frontend/src/app/router/index.js` and a tab title in `PAGE_TITLES`.
7. **Menus**: header (`AppHeader.vue`), footer (`AppFooter.vue`), and the home page tiles if it is
   a main feature.
8. **Messages**: success with `showToast()`, "Are you sure?" with `askConfirm()`, and every caught
   error with `reportError(err, '<File>: <function>')` so it reaches the problem log.
9. **Languages**: the site is in English, Bahasa Malaysia and Simplified Chinese. Write every text people
   see as `t('Log in')`, with `t('{count} cars', { count })` for what changes, and add both translations
   to the module's `translations/ms.json` and `zh.json` (or `shared/translations/` when more than one
   module uses the text). Always use whole sentences, never pieces joined with `+`. A fixed label
   outside a component is a getter, `get label() { return t('Towing') }`, so it follows a switch of
   language; a sentence with a link inside uses `TranslatedText`. Dates go through `format.js`. What members write is
   never translated. A new `raise exception` in the database is added to `shared/utils/refusals.js`.
   `npm run lint` lists what is missing.
10. **Docs**: the table in `docs/DATABASE.md`, and the folder guide and module table in `README.md` if the module is new.
11. **Check**: `npm run format`, `npm run lint`, `npm run build`, then try it in the browser in light
    and dark mode and on a phone width.

## Naming at a glance

| What | Pattern | Example |
|---|---|---|
| Table | plural `snake_case` | `car_meets` |
| Service | `<thing>Service.js` | `carMeetService.js` |
| Component, page | `PascalCase.vue`; pages end in `View` | `CarMeetCard.vue`, `CarMeetsView.vue` |
| Shared basic piece | starts with `Base` | `BaseDatePicker.vue` |
| Reusable logic | starts with `use` | `useListFilters.js` |
| Route name | kebab-case: `<things>`, `<thing>-detail`, `new-<thing>`, `edit-<thing>`, `my-<things>` | `car-meet-detail` |
| Web address | short and readable | `/meets/5` |
| Error source | `File: function` | `NewCarMeetView: handleSubmit` |
