# JDM Cornerz Roadmap

## Decisions made

| Question | Decision | What it means for the build |
|---|---|---|
| Who can sell cars? | Individuals and dealers | Listings carry a seller type (individual or dealer). Dealers can later get a verified badge. |
| Who manages bookings? | Workshops, on our website | Workshops need their own accounts and a simple dashboard to confirm, reschedule or decline. |
| Pricing | Free first, charge later | Build no payment features now. Keep user "plans" in mind so charging can be added later without a rewrite. |

## Account types (roles)

- **Owner**: a normal user. Has a garage, books appointments, writes reviews, buys or sells a car.
- **Workshop**: manages its profile, receives and answers bookings.
- **Dealer**: posts many car listings (later: verified badge).

One person can be an owner and also sell a car. A workshop or dealer account is requested and approved.

## Build order

1. **Step 0** Clean up the starter files. (done)
2. **Step 1** Create a Supabase project (database + login + photo storage).
3. **Step 2** Connect the site to Supabase (keys kept in a `.env` file, never saved in Git).
4. **Step 3** Move the sample workshops and parts into real database tables.
5. **Step 4** Accounts: sign up, log in, log out, with roles. Garage saved to the account.
6. **Step 5** Workshop bookings: owner requests, workshop confirms or proposes another time.
7. **Step 6** Car listings: post with photos, browse, filter, contact the seller.
8. **Step 7** Verified reviews (only after a completed booking), then deploy online.

## Later (not now)

- Escrow payments, listing fees, subscriptions, commission
- Auction-sheet check, chassis/VIN lookup, scam reports
- Want-list alerts, price guide, events, community forum
- Mobile app (the website is already built to fit phone screens)

## Malaysia notes

- PDPA applies once we store names, phone numbers and addresses.
- Workshop and dealer verification: check SSM business registration.
- Payment options for later: Billplz, ToyyibPay, Stripe.
