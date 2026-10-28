# JDM Cornerz

A one-stop website for JDM car owners in Malaysia: find trusted workshops by car brand and
specialty, and find half-cut and used parts for old Japanese cars.

Status: **prototype**. All data is made-up sample data.

## Tech

- [Vue 3](https://vuejs.org/) (plain JavaScript) with [Vite](https://vite.dev/)
- [Vue Router](https://router.vuejs.org/) for pages
- ESLint + Prettier for code quality and formatting

## Getting started

Needs [Node.js](https://nodejs.org/) 22.18 or newer.

```sh
npm install      # download the tools the project needs (first time only)
npm run dev      # start the site locally, then open the address it prints
```

## Other commands

```sh
npm run build    # create the final files for putting the site online
npm run lint     # check the code for mistakes
npm run format   # tidy up code formatting
```

## Folder guide

```
src/
  assets/styles/   Colours (tokens.css) and site-wide styles (base.css)
  components/      Small reusable pieces, grouped by feature
    common/        Used everywhere: BaseButton, BaseSelect, BaseTag, EmptyState
    layout/        Site frame: AppHeader
    workshops/     WorkshopCard
    parts/         PartCard
    garage/        GarageCarCard
  composables/     Reusable logic (useGarage: the saved-cars list)
  data/            Sample data (replaced by a real database later)
  router/          Which web address shows which page
  utils/           Small helper functions (price format, etc.)
  views/           Full pages: Home, Workshops, Parts, Garage, About, NotFound
  App.vue          The page frame that wraps every view
  main.js          Where the app starts
```

## Naming rules

- Components and pages: `PascalCase.vue` (e.g. `WorkshopCard.vue`). Pages end in `View`.
- Reusable basic pieces start with `Base` (e.g. `BaseButton.vue`).
- Logic helpers start with `use` (e.g. `useGarage.js`).
- Everything else (utils, data, folders): lowercase.
