# JDM Cornerz

A one-stop website for JDM car owners in Malaysia: find trusted workshops and book a service,
read verified reviews, find half-cut and used parts, buy, sell or rent JDM cars, book car services
(towing, road tax, insurance...) and join meets.

Status: **prototype**. All data is made-up sample data.

## Tech

- [Vue 3](https://vuejs.org/) (plain JavaScript) with [Vite](https://vite.dev/)
- [Vue Router](https://router.vuejs.org/) for pages
- ESLint + Prettier for code quality and formatting
- Fonts: Hanken Grotesk for text and Michroma for page titles, chassis codes and big numbers,
  bundled with the site via `@fontsource`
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
npm run db:list  # list the database migrations
npm run db:migrate  # run new database migrations (after going live, see docs/GOING_LIVE.md)
```

## Folder guide

The project is split in three, so each part can be moved or replaced on its own when the site goes
live:

| Folder                           | What it is                                                                                | Where it runs                                                 |
| -------------------------------- | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| `frontend/`                      | The website: pages, building blocks, styles                                               | In the visitor's browser (published by the host, e.g. Vercel) |
| `backend/`                       | The code that talks to the server: the Supabase connection and one service file per table | Bundled into the website, calls Supabase                      |
| `database/`                      | The SQL: tables, security rules, automatic checks and notifications, sample data          | In Supabase (run in the SQL Editor)                           |
| `deploy/` + `.github/workflows/` | The **Go live** button and automatic updates of the live site                             | On GitHub (GitHub Actions)                                    |

Inside `frontend/` and `backend/`, everything for one feature sits in one **module** folder with
the same name on both sides, e.g. `frontend/src/modules/rentals/` and `backend/rentals/`:

| Module          | Feature                                                                                                               |
| --------------- | --------------------------------------------------------------------------------------------------------------------- |
| `account`       | Log in, sign up, password reset, account settings                                                                     |
| `admin`         | The Admin page (business applications, reports, service appointments, problem log)                                    |
| `business`      | "Register my business" (become a workshop, dealer or car service)                                                     |
| `workshops`     | Workshops, booking them, time slots, My bookings, the workshop dashboard and page editor                              |
| `parts`         | Half-cut and used parts for sale, and part alerts for a chassis code                                                  |
| `cars`          | Cars for sale                                                                                                         |
| `rentals`       | Cars for rent, rental requests and offers, My rentals                                                                 |
| `carServices`   | Road tax, insurance, inspection, JPJ runner and towing vendors and appointments, the vendor dashboard and page editor |
| `meets`         | Car meets and events                                                                                                  |
| `garage`        | My garage: cars, service log, road tax and insurance renewals and reminders                                           |
| `reports`       | "Report this ..." on every car, part, rental car and meet                                                             |
| `reviews`       | Verified ratings for every feature, "Listed by", the seller's contact box, and "I bought this" for parts and cars     |
| `notifications` | The bell and the appointments shortcut (B key) in the top bar                                                         |
| `saved`         | The heart button and the Saved page                                                                                   |
| `site`          | Home, About, Privacy Policy, Terms of Use, page not found                                                             |

```
frontend/
  index.html         The one HTML page the website starts from
  public/            Files served as they are (tab and phone icons, the picture shown when a link
                     is shared, robots.txt, redirect rules)
  src/
    main.js          Where the app starts
    App.vue          The frame around every page (background, header, footer, the "Are you
                     sure?" box and the slide-in messages)
    app/             The site frame, shared by every module
      router/        Which web address shows which page, and which pages need a login
      layout/        AppHeader, AppFooter,
                     UserMenu, ThemeToggle, PrototypeBanner
      plugins/       formErrors: our own message under a form field instead of the browser bubble
      styles/        tokens.css: colours, fonts and sizes for the light and dark themes
                     base.css:   site-wide styles and shared classes (surface-card, open-sections,
                                 choice-card, tabs, car-studio, form-message, ...)
    modules/<module>/  One folder per feature (see the table above), with the parts it needs:
      views/         Full pages, one file per page, names end in "View"
      components/    That feature's cards, forms and panels
      constants/     Fixed lists and labels (statuses, categories, sort orders, ...)
      composables/   That feature's reusable logic, names start with "use" (e.g. useAuth)
      utils/         That feature's small helpers (e.g. garage reminders, "Listed by")
      content/       (site only) the Privacy Policy and Terms of Use texts
    shared/          Used by many modules:
      components/    Fields: BaseDatePicker (calendar), BaseTimePicker, BaseSelect,
                     BaseNumberInput (RM / km, with commas), BasePhoneInput (+60),
                     BaseSearchInput, BaseEmailInput (spots typos), BasePasswordInput,
                     BaseTextarea, PhotoPicker, BaseCheckboxGroup, BaseSwitch, ResultsBar.
                     Feedback: ConfirmDialog, ToastList, LoadingSkeleton, EmptyState.
                     Others: BaseButton, BaseCard, BaseTag, CardMedia, BusinessCard (a
                     workshop or service in a list), EntityHeading (the heading of its
                     own page), PageHero (the stage with a car at the top of a main
                     section), TruncatedText
                     (cuts off with "…" and shows a tooltip), CallToAction, PhotoGallery,
                     CancelWithMessage, SpecSheet, StatusBadge, AppointmentCard, ...
      art/           AppLogo (the turbo logo), PartRender (piston, gears, wheel...: a picture that
                     turns into the moving 3D model on hover) and LegendCar (the four signature cars
                     drawn in light: legendCarLines has their lines, legendCars their credits and which
                     section shows which). renders/ holds
                     pictures of the 3D models as they stand still: take them again when a model changes
      three/         The 3D models (three.js), only downloaded when one is shown: studio (light and
                     camera), materials, shapes (modelling helpers), partModels (car parts),
                     topicModels (what a page is about: a garage, a tow truck...), liveParts (the one
                     under the mouse), and the home page's DC2 Integra Type R: engineModel (its
                     B18C), dashModel (the driver's side), dashControls (wheel, gear lever,
                     ignition, pedals), gaugeCluster, hondaMarks (its lettering)
                     and roadView (through the windscreen)
      composables/   useAsyncData, useConfirm (askConfirm), useToast (showToast),
                     useFloatingPanel, useListFilters, usePageTitle, useRowAction, useTheme, ...
      constants/     Site name and contact email, photo size and type rules
      utils/         formatPrice, formatDate, date maths, phone numbers and WhatsApp links,
                     preparePhoto (shrinks photos before upload), watchForever, ...
backend/
  supabaseClient.js  The one connection to Supabase (address and key from .env.local)
  <module>/          One service file per table, e.g. rentals/rentalCarService.js and
                     rentals/rentalBookingService.js: the only code that reads and writes it
  shared/            photoService (uploading photos), errorReportService (the problem log),
                     storageBuckets (where photos are kept)
database/
  migrations/        SQL that creates and changes the database, run in date order
  seed.sql           Made-up sample workshops and parts (run once, after the migrations)
  demo_data.sql      Made-up samples for every feature, owned by your account, to try things out
                     (demo_data_remove.sql takes them away again)
deploy/              The scripts behind the Go live button: database migrations, Vercel upload,
                     domain, Supabase login addresses, live-site check (run by GitHub Actions)
.github/workflows/   go-live (the button), update-live-site (every push), publish-site (the steps)
docs/                ROADMAP (plan), DATABASE (map of the tables), TROUBLESHOOTING (finding a
                     problem), ADDING_A_FEATURE (checklist and naming), GOING_LIVE (own domain),
                     SAMPLE_PHOTOS (credits for the photos on the sample listings)
```

In code, `@/` means `frontend/src/` and `@backend/` means `backend/`, e.g.
`import { fetchRentalCars } from '@backend/rentals/rentalCarService'`. The backend never imports
from the frontend, so it can be moved or replaced on its own. The settings (`vite.config.js`,
`package.json`, `.env.local`) stay at the top of the project, and `npm run build` still puts the
finished site in `dist/`, so hosting settings do not change.

The database migrations stay in one folder in date order (not split by module), because Supabase
must run them in that order and a migration that has run is never edited. Which tables belong to
which module is listed in [docs/DATABASE.md](docs/DATABASE.md).

## Database tables

| Table                    | What it holds                                                                                                                             |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `profiles`               | One row per account: display name, phone and role (`owner`, `workshop`, `dealer`, `service` or `admin`)                                   |
| `business_applications`  | Requests to become a workshop, dealer or car service, approved or rejected by an admin                                                    |
| `workshops`              | Workshops; `manager_id` is the account that runs it                                                                                       |
| `bookings`               | Service requests from owners to workshops                                                                                                 |
| `reviews`                | Verified ratings of workshops, rental cars, car services and sellers, one per finished booking, rental, appointment or confirmed purchase |
| `listing_purchases`      | "I bought this": a buyer asks, the seller confirms, then the buyer can rate the seller                                                    |
| `car_listings`           | Cars for sale, photos in the `car-photos` storage bucket                                                                                  |
| `listing_reports`        | Reports of suspicious cars, parts, rental cars and meets                                                                                  |
| `part_listings`          | Half-cut and used parts for sale, photos in the `part-photos` storage bucket                                                              |
| `part_alerts`            | Chassis codes members want to hear about when a matching part is posted                                                                   |
| `garage_cars`            | The cars each owner keeps in "My garage", with road tax, insurance and service reminder dates                                             |
| `garage_service_records` | Each garage car's service and modification log                                                                                            |
| `garage_renewals`        | Each garage car's road tax and insurance renewals; the latest sets the car's expiry date                                                  |
| `rental_cars`            | Cars offered for rent by their owners, photos in the `car-photos` storage bucket                                                          |
| `rental_bookings`        | Rental requests with the renter's times and optional offer, accepted or rejected by the owner                                             |
| `service_vendors`        | Towing, road tax, insurance, inspection and JPJ runner businesses; `manager_id` is the account that runs it (empty: our admins answer)    |
| `service_appointments`   | Members' appointments with those vendors; paid at the appointment, or a tow claimed from insurance                                        |
| `car_meets`              | Car meets, touge runs, track days and car shows                                                                                           |
| `car_meet_attendees`     | Who said "I'm going" to each car meet                                                                                                     |
| `saved_items`            | What each person saved with the heart: a car listing, a part listing or a car meet                                                        |
| `error_reports`          | The problem log: unexpected errors from visitors' devices, read on the Admin page                                                         |
| `notifications`          | The bell in the top bar: booking replies, reviews, meet sign-ups, saves and admin alerts, written by the database itself and pushed live  |

Columns use `snake_case` in the database and `camelCase` in the website code; each service file
converts between the two in one place.

More in [docs/DATABASE.md](docs/DATABASE.md): how the tables link, the rules the database enforces
itself, and database naming.

## Putting the site online

The site runs on `localhost` for now. Going live is one button: after a one-time setup (4 keys
saved in GitHub), **Actions > Go live** checks the code, updates the database, publishes the site on
Vercel, connects your domain and tells Supabase the new address. Then every push updates the live
site by itself. The step-by-step guide is [docs/GOING_LIVE.md](docs/GOING_LIVE.md).

## Setting up your own database

1. Create a free project at [supabase.com](https://supabase.com).
2. Copy `.env.example` to `.env.local` and fill in the project URL and publishable key
   (Project Settings > API).
3. In Supabase open **SQL Editor** and run each file in `database/migrations/`, then `database/seed.sql`.

## Naming rules

The full checklist for adding a feature, with every naming pattern, is in
[docs/ADDING_A_FEATURE.md](docs/ADDING_A_FEATURE.md). When something breaks, start with
[docs/TROUBLESHOOTING.md](docs/TROUBLESHOOTING.md) and the problem log on the Admin page.

- Components and pages: `PascalCase.vue` (e.g. `WorkshopCard.vue`). Pages end in `View`.
- Reusable basic pieces start with `Base` (e.g. `BaseButton.vue`).
- Logic helpers start with `use` (e.g. `useGarage.js`).
- Everything else (utils, constants, folders): `camelCase` (e.g. `preparePhoto.js`).
