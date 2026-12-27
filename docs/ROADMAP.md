# JDM Cornerz Roadmap

## Decisions made

| Question | Decision | What it means for the build |
|---|---|---|
| Who can sell cars? | Individuals and dealers | Listings carry a seller type (individual or dealer). Dealers can later get a verified badge. |
| Who manages bookings? | Workshops, on our website | Workshops need their own accounts and a simple dashboard to confirm, reschedule or decline. |
| Who can rent out cars? | Only licensed companies | The Rentals page links to partner companies; booking and paying happens on their website. |
| Pricing | Free first, charge later | Build no payment features now. Keep user "plans" in mind so charging can be added later without a rewrite. |

## Account types (roles)

- **Owner**: a normal user. Has a garage, books appointments, writes reviews, buys or sells a car.
- **Workshop**: edits its own page, receives and answers bookings. Its menus start with the dashboard
  and leave out the car-owner pages (My garage, My bookings); logging in opens the dashboard.
- **Worker**: an owner who joined a workshop with an invite link from its manager (Workers page). Sees that
  workshop's bookings on a Dashboard tab, but cannot answer them. Not a role: a row in `workshop_workers`.
- **Dealer**: posts many car listings (later: verified badge).
- **Car service**: towing, road tax, insurance, inspection or JPJ runner; edits its page and price, and
  answers appointments.
- **Admin**: approves business applications and handles reports (the Admin page).

One person can be an owner and also sell a car. A business account is requested on the
"Register my business" page and approved by an admin.

## Build order

1. **Step 0** Clean up the starter files. (done)
2. **Step 1** Create a Supabase project (database + login + photo storage). (done)
3. **Step 2** Connect the site to Supabase (keys kept in a `.env` file, never saved in Git). (done)
4. **Step 3** Move the sample workshops and parts into real database tables. (done)
5. **Step 4** Accounts: sign up, log in, log out, with roles. Garage saved to the account. (done)
6. **Step 5** Workshop bookings: owner requests, workshop confirms or proposes another time. (done)
7. **Step 6** Car listings: post with photos, browse, filter, contact the seller. (done)
8. **Step 7** Verified reviews (only after a completed booking). (done)
9. **Step 8** Parts for sale: post with photos, browse, filter, WhatsApp the seller, My parts. (done)
10. **Step 9** Workshops and dealers apply themselves; admin page to approve them and handle reports. (done)
11. **Step 10** Privacy Policy and Terms of Use pages; sign-up asks people to agree to them. (done)
12. **Step 11** Car meets & events with "I'm going"; garage service log with road tax, insurance and
    service reminders. (done)
13. **Step 12** Change listing photos after posting; Account settings (name, phone that fills in
    forms, password, delete account); Saved items (a heart on cars, parts and meets). (done)
14. **Step 13** Car rentals with offers, car services with appointments, notifications, and reviews for
    all of them. (done)
15. **Step 14** Businesses edit their own page, car services register themselves, reports for every kind
    of listing, part alerts, and photos made smaller before upload. (done)
16. **Step 15** Job quotes: owners describe a job once, workshops send a price, the owner books one. (done)
17. **Step 16** Partner links (licensed rental companies and car marketplaces, replacing rentals between
    members), and wanted cars with alerts. (done)
18. **Step 17** Buyer toolkit: compare cars side by side, a monthly loan estimate, and the ownership
    transfer steps and fees (kept in `frontend/src/modules/cars/constants/ownershipTransfer.js`: check
    them against JPJ and Puspakom now and then). (done)
19. **Step 18** Car Passport: workshops confirm the work when they finish a booking, owners share it by link or on
    a listing, and hand it to the buyer. (done)
20. **Step 19** Deploy online.

## Before launch checklist

- Turn **Confirm email** back on in Supabase (Authentication > Sign In / Providers > Email) and set up a
  proper email sender (custom SMTP), because the free built-in sender is heavily limited.
- Replace the sample workshops and parts with real ones, then remove the "Prototype only" banner
  (`frontend/src/app/layout/PrototypeBanner.vue`, used in `App.vue`).
- Put the site on the new domain: the one-time setup and the **Go live** button in [GOING_LIVE.md](GOING_LIVE.md).
- Move car and parts filtering from the browser to the database, and add pagination, once there are
  hundreds of listings.
- Set the support email in `frontend/src/shared/constants/site.js` (shown on the Privacy and Terms pages).
- Have a lawyer review the Privacy Policy and Terms (`frontend/src/modules/site/content/`), and add a Bahasa Malaysia
  version of the privacy notice (PDPA asks for both languages).

## Later (not now)

- Escrow payments, listing fees, subscriptions, commission
- Cars from partner marketplaces in our own lists and alerts, once each has agreed in writing (never copy
  them without permission)
- Auction-sheet check, chassis/VIN lookup
- Price guide, community forum
- Reminder emails or phone notifications for road tax, insurance and services
- Mobile app (the website is already built to fit phone screens)

## Malaysia notes

- PDPA applies once we store names, phone numbers and addresses.
- Workshop and dealer verification: check SSM business registration.
- Payment options for later: Billplz, ToyyibPay, Stripe.
