# JDM Cornerz

A one-stop website for JDM car owners in Malaysia: find trusted workshops and book a service,
read verified reviews, find half-cut and used parts, and buy or sell JDM cars.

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
  main.js          Where the app starts
  App.vue          The frame around every page (background, header, footer, the "Are you sure?"
                   box and the slide-in messages)
  router/          Which web address shows which page, and which pages need a login
  views/           Full pages, one file per page, in the same feature folders as components/
                   (e.g. views/cars/CarListingsView.vue). Names end in "View"
  components/      Smaller building blocks, grouped by feature:
    common/        Used everywhere. Fields: BaseDatePicker (calendar), BaseTimePicker, BaseSelect,
                   BaseNumberInput (RM / km, with commas), BasePhoneInput (+60), BaseSearchInput,
                   BaseEmailInput (spots typos), BasePasswordInput (strength, Caps Lock),
                   BaseTextarea (grows, counts characters), PhotoPicker, BaseCheckboxGroup,
                   SaveButton (the heart). ResultsBar (count, sort, clear filters).
                   Feedback: ConfirmDialog ("Are you sure?"), ToastList (slide-in messages),
                   LoadingSkeleton (shimmer while loading), EmptyState (nothing-here / error box).
                   Others: BaseButton, BaseCard, BaseTag, CardMedia (coloured card header),
                   CallToAction, PhotoGallery (with full screen), SellerContact (WhatsApp / call
                   box), StatusBadge
    layout/        The site frame: AppHeader, AppFooter, AppBackdrop (the touge scene behind every
                   page), UserMenu, ThemeToggle, PrototypeBanner
    art/           Drawings: AppLogo (the turbo logo), HeroArt (home banner), LegendCar (the Four
                   Kings: R34 GT-R, A80 Supra, FD3S RX-7, NA1 NSX; shapes in legendCarShapes.js)
    auth/          Log in / sign up form and its two-panel layout
    onboarding/    GettingStarted: the first-steps checklist on the home page for new members
    workshops/  bookings/  reviews/  cars/  parts/  rentals/  carServices/  meets/  garage/
    business/  admin/
                   One folder per feature, holding that feature's cards and forms
                   (cars/ and parts/ hold the car listing and part listing cards and forms,
                   business/ the "Register my business" form, admin/ the admin page cards)
  composables/     Reusable logic, names start with "use" (useAuth: who is logged in,
                   useAsyncData: loading state, useConfirm: askConfirm(), useToast: showToast(),
                   useFloatingPanel: pop-up lists and calendars, useListFilters: search,
                   filters and sorting of list pages, usePageTitle: the browser
                   tab title, useRowAction: buttons on list items, useSavedItems: hearts, ...)
  plugins/         formErrors: our own message under a form field instead of the browser bubble
  services/        The only place that talks to the database, one file per table
                   (workshopService, bookingService, carListingService, partListingService, ...)
  constants/       Fixed lists and labels (booking statuses, car brands, the contact email, ...)
  content/         Long texts shown on the site: the Privacy Policy and Terms of Use
  utils/           Small helper functions (formatPrice, formatDate, date maths, reminders,
                   Malaysian phone numbers and WhatsApp links, tidying typed numbers,
                   email typo suggestions, ...)
  lib/             The connection to Supabase
  assets/styles/   tokens.css: colours, fonts and sizes for the light and dark themes
                   base.css:   site-wide styles and shared classes (glass-card, form-message, ...)
supabase/
  migrations/      SQL that creates and changes the database, run in date order
  seed.sql         Made-up sample workshops and parts (run once, after the migrations)
  demo_data.sql    Made-up samples for every feature, owned by your account, to try things out
                   (demo_data_remove.sql takes them away again)
docs/              ROADMAP (plan), DATABASE (map of the tables), TROUBLESHOOTING (finding a
                   problem), ADDING_A_FEATURE (checklist and naming), GOING_LIVE (own domain)
public/            Files served as they are (tab icon, redirect rules)
```

## Database tables

| Table | What it holds |
|---|---|
| `profiles` | One row per account: display name, phone and role (`owner`, `workshop`, `dealer` or `admin`) |
| `business_applications` | Requests to become a workshop or dealer, approved or rejected by an admin |
| `workshops` | Workshops; `manager_id` is the account that runs it |
| `bookings` | Service requests from owners to workshops |
| `reviews` | Verified reviews, one per completed booking |
| `car_listings` | Cars for sale, photos in the `car-photos` storage bucket |
| `car_listing_reports` | Reports of suspicious car listings |
| `part_listings` | Half-cut and used parts for sale, photos in the `part-photos` storage bucket |
| `garage_cars` | The cars each owner keeps in "My garage", with road tax, insurance and service reminder dates |
| `garage_service_records` | Each garage car's service and modification log |
| `garage_renewals` | Each garage car's road tax and insurance renewals; the latest sets the car's expiry date |
| `rental_cars` | Cars offered for rent by their owners, photos in the `car-photos` storage bucket |
| `rental_bookings` | Rental requests with the renter's times and optional offer, accepted or rejected by the owner |
| `service_vendors` | Towing, road tax, insurance, inspection and JPJ runner businesses, added by admins |
| `service_appointments` | Members' appointments with those vendors; paid at the appointment, or a tow claimed from insurance |
| `car_meets` | Car meets, touge runs, track days and car shows |
| `car_meet_attendees` | Who said "I'm going" to each car meet |
| `saved_items` | What each person saved with the heart: a car listing, a part listing or a car meet |
| `error_reports` | The problem log: unexpected errors from visitors' devices, read on the Admin page |
| `notifications` | The bell in the top bar: booking replies, reviews, meet sign-ups, saves and admin alerts, written by the database itself and pushed live |

Columns use `snake_case` in the database and `camelCase` in the website code; each service file
converts between the two in one place.

More in [docs/DATABASE.md](docs/DATABASE.md): how the tables link, the rules the database enforces
itself, and database naming.

## Putting the site online

The site runs on `localhost` for now. To put it on your own domain (host, DNS records, Supabase
settings and a check-list), follow the step-by-step guide in [docs/GOING_LIVE.md](docs/GOING_LIVE.md).

## Setting up your own database

1. Create a free project at [supabase.com](https://supabase.com).
2. Copy `.env.example` to `.env.local` and fill in the project URL and publishable key
   (Project Settings > API).
3. In Supabase open **SQL Editor** and run each file in `supabase/migrations/`, then `supabase/seed.sql`.

## Naming rules

The full checklist for adding a feature, with every naming pattern, is in
[docs/ADDING_A_FEATURE.md](docs/ADDING_A_FEATURE.md). When something breaks, start with
[docs/TROUBLESHOOTING.md](docs/TROUBLESHOOTING.md) and the problem log on the Admin page.

- Components and pages: `PascalCase.vue` (e.g. `WorkshopCard.vue`). Pages end in `View`.
- Reusable basic pieces start with `Base` (e.g. `BaseButton.vue`).
- Logic helpers start with `use` (e.g. `useGarage.js`).
- Everything else (utils, data, folders): lowercase.
