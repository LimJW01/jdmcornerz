# JDM Cornerz: rules for every change

This site is going to be released to the public. Follow these rules on every request.

## 1. Only the code that is needed

- Write the smallest change that fully does the job. No speculative options, unused props,
  "just in case" branches, or leftover debug code.
- Before writing something new, look for an existing component, composable, util or CSS class
  that already does it (`frontend/src/shared/`, `frontend/src/app/styles/`, the module's own folders)
  and reuse it.
- When the same markup, logic or styles would appear in two places, make one shared piece instead
  of copying it.
- When a change makes code unused (imports, props, CSS classes, tokens, components), delete it in
  the same change.

## 2. Files named and placed properly

- Follow the folder guide in [README.md](README.md) and the naming checklist in
  [docs/ADDING_A_FEATURE.md](docs/ADDING_A_FEATURE.md).
- Code for one feature lives in its module: `frontend/src/modules/<module>/` (views, components,
  constants, composables, utils) and `backend/<module>/` (one service file per table).
- Code used by more than one module goes in `frontend/src/shared/`; site-wide styles and design
  tokens go in `frontend/src/app/styles/`.
- Names: pages end in `View`, composables start with `use`, base inputs start with `Base`,
  components are PascalCase, other files are camelCase. Names say what the thing is
  (e.g. `ServiceVendorCard.vue`, not `Card2.vue`).
- When adding or moving a shared piece, module or table, update the README folder guide and
  `docs/` to match.

## 3. Ready for real users

- Think through how a real user would use the feature, and make it behave the way they would
  expect: empty, loading and error states, long text, mobile widths, light and dark mode, logged
  in and logged out, and the different roles (owner, workshop, dealer, admin).
- Validate input and show clear, friendly messages. Never lose what a user typed.
- Keep the design consistent with the rest of the site (same tokens, fonts, spacing, components).
- Check every visible change in the browser before finishing, and run `npm run lint`.

## Workflow

- When a change is done and checked, commit it and push it straight to `main` on GitHub without
  asking first. If the push is rejected, `git pull --rebase` and push again.
