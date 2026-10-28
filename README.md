# JDM Cornerz

A one-stop website for JDM car owners in Malaysia: find trusted workshops by car brand and
specialty, and find half-cut and used parts for old Japanese cars.

Status: **prototype**. All data is made-up sample data.

## Tech

- [Vue 3](https://vuejs.org/) (plain JavaScript) with [Vite](https://vite.dev/)
- [Vue Router](https://router.vuejs.org/) for pages
- ESLint + Prettier for code quality and formatting
- Fonts: Sora (headings) and Inter (text), bundled with the site via `@fontsource-variable`
- Icons: [Lucide](https://lucide.dev/) (`lucide-vue-next`)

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
  assets/styles/   Colours for the light and dark themes (tokens.css) and site-wide styles (base.css)
  components/      Small reusable pieces, grouped by feature
    common/        Used everywhere: BaseButton, BaseSelect, BaseTag, EmptyState, BaseCard (the standard
                   card: buttons always pinned to the bottom), CardMedia (coloured card header)
    layout/        Site frame: AppHeader, AppFooter, AppLogo (the turbocharger logo), UserMenu (avatar
                   menu), ThemeToggle (light/dark switch), AppBackdrop (the touge sunset scene behind
                   every page), LegendCar (the Four Kings of JDM - R34 GT-R, A80 Supra, FD3S RX-7,
                   NA1 NSX; outlines in legendCarShapes.js were extracted from reference photos,
                   scaled to real length)
    home/          Home page pieces (HeroArt: the tachometer and car illustration)
    workshops/     WorkshopCard
    parts/         PartCard
    garage/        GarageCarCard
  composables/     Reusable logic (useAuth: login state, useTheme: light/dark, useAsyncData: loading state)
  lib/             Connections to outside services (supabase.js)
  services/        Code that reads/writes the database (workshopService, partService)
  router/          Which web address shows which page
  utils/           Small helper functions (price format, etc.)
  views/           Full pages: Home, Workshops, Parts, Garage, About, NotFound
  App.vue          The page frame that wraps every view
  main.js          Where the app starts
supabase/
  migrations/      SQL that creates/changes database tables (run in order, by date)
  seed.sql         Made-up sample data to fill the tables
docs/              Roadmap and project notes
```

## Putting the site online

The site is a static website (`npm run build` creates a `dist/` folder), so any static host works.
`vercel.json` (Vercel) and `public/_redirects` (Netlify, Cloudflare Pages) make page addresses like
`/cars/5` work when someone opens them directly.

1. Push the code to GitHub.
2. On the host, import the repository (build command `npm run build`, output folder `dist`).
3. Add two environment variables on the host: `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`
   (same values as in `.env.local`).
4. In Supabase: Authentication > URL Configuration, set **Site URL** to the live address and add it
   under **Redirect URLs**.

## Setting up your own database

1. Create a free project at [supabase.com](https://supabase.com).
2. Copy `.env.example` to `.env.local` and fill in the project URL and publishable key
   (Project Settings > API).
3. In Supabase open **SQL Editor** and run each file in `supabase/migrations/`, then `supabase/seed.sql`.

## Naming rules

- Components and pages: `PascalCase.vue` (e.g. `WorkshopCard.vue`). Pages end in `View`.
- Reusable basic pieces start with `Base` (e.g. `BaseButton.vue`).
- Logic helpers start with `use` (e.g. `useGarage.js`).
- Everything else (utils, data, folders): lowercase.
