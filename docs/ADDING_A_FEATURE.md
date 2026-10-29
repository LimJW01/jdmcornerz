# Adding a feature

Every feature is built the same way, in the same folders, so a new one fits in without anyone
having to learn something new. Car meets (`car_meets`) are a good example to copy.

## The steps

1. **Database**: add `supabase/migrations/YYYYMMDDHHMMSS_create_<things>.sql` with the table, its
   indexes, row level security policies and a `comment on table` describing it.
   Never change a migration that has already been run; add a new one.
2. **Service**: `src/services/<thing>Service.js`, the only file that reads and writes the table.
   It has one `<THING>_COLUMNS` list and one `to<Thing>()` function that turns database names
   (`snake_case`) into site names (`camelCase`).
3. **Fixed choices** (types, statuses, sort orders): `src/constants/<feature>.js`.
4. **Pieces of the page**: `src/components/<feature>/` (e.g. `<Thing>Card.vue`, `<Thing>Form.vue`).
   Use the shared pieces in `components/common/` (`BaseButton`, `BaseSelect`, `BaseDatePicker`,
   `EmptyState`, `LoadingSkeleton`, `ResultsBar`...) instead of making new ones.
   A long form starts with `<FormProgress noun="..." />` and groups its fields into numbered
   `<FormSection>` steps; both work out what is filled in from the fields' `required` rules.
5. **Pages**: `src/views/<feature>/`, one file per page, ending in `View`
   (`<Things>View`, `<Thing>DetailView`, `New<Thing>View`, `Edit<Thing>View`).
6. **Addresses**: add the routes in `src/router/index.js` and a tab title in `PAGE_TITLES`.
7. **Menus**: header (`AppHeader.vue`), footer (`AppFooter.vue`), and the home page tiles if it is
   a main feature.
8. **Messages**: success with `showToast()`, "Are you sure?" with `askConfirm()`, and every caught
   error with `reportError(err, '<File>: <function>')` so it reaches the problem log.
9. **Docs**: the table in `docs/DATABASE.md`, and the folder guide in `README.md` if a folder is new.
10. **Check**: `npm run format`, `npm run lint`, `npm run build`, then try it in the browser in light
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
