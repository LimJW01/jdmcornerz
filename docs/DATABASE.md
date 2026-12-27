# Database map

The database is Supabase (PostgreSQL). Everything is created by the files in
`database/migrations/`, run in date order. Every table also carries a short description, visible in
Supabase's Table Editor.

## How the tables link

Each arrow reads "has many". All tables live in the `public` schema, except the login accounts
(`auth.users`), which Supabase manages.

```mermaid
erDiagram
  auth_users ||--|| profiles : "has one"
  auth_users ||--o{ garage_cars : owns
  garage_cars ||--o{ garage_service_records : "service log"
  garage_cars ||--o{ garage_renewals : "road tax & insurance"
  garage_cars ||--o| car_passports : shares
  garage_cars ||--o{ passport_entries : "confirmed work"
  bookings ||--o| passport_entries : "written down in"
  car_listings ||--o| car_passports : "shown on"
  auth_users ||--o{ bookings : makes
  workshops ||--o{ bookings : receives
  workshops ||--o{ workshop_workers : "worked at by"
  auth_users ||--o| workshop_workers : "works as"
  workshops ||--o{ workshop_invites : "invites with"
  auth_users ||--o{ quote_requests : "asks a price for"
  quote_requests ||--o{ workshop_quotes : "gets"
  workshops ||--o{ workshop_quotes : sends
  quote_requests ||--o{ bookings : "booked as"
  bookings ||--o| reviews : "may get one"
  rental_bookings ||--o| reviews : "may get one"
  service_appointments ||--o| reviews : "may get one"
  listing_purchases ||--o| reviews : "may get one"
  auth_users ||--o{ car_listings : sells
  car_listings ||--o{ listing_reports : "reported in"
  part_listings ||--o{ listing_reports : "reported in"
  rental_cars ||--o{ listing_reports : "reported in"
  car_meets ||--o{ listing_reports : "reported in"
  auth_users ||--o{ wanted_cars : "wants to buy"
  auth_users ||--o{ part_listings : sells
  auth_users ||--o{ part_alerts : "wants parts for"
  part_listings ||--o{ listing_purchases : "bought in"
  car_listings ||--o{ listing_purchases : "bought in"
  auth_users ||--o{ listing_purchases : buys
  auth_users ||--o{ rental_cars : "rents out"
  rental_cars ||--o{ rental_bookings : "requested in"
  auth_users ||--o{ rental_bookings : "asks to rent"
  service_vendors ||--o{ service_appointments : receives
  auth_users ||--o{ service_appointments : books
  auth_users ||--o{ car_meets : organises
  car_meets ||--o{ car_meet_attendees : "going"
  auth_users ||--o{ saved_items : saves
  car_listings ||--o{ saved_items : ""
  part_listings ||--o{ saved_items : ""
  car_meets ||--o{ saved_items : ""
  auth_users ||--o{ business_applications : "applies with"
  auth_users ||--o{ error_reports : "problem log"
  auth_users ||--o{ notifications : "bell"
```

When an account is deleted, everything it owns is deleted with it (`on delete cascade`), including
the workshop or car service it runs (customers with a booking are told). Only problem reports stay,
without a name.

## Tables

| Table | What it holds | Code that reads and writes it |
|---|---|---|
| `profiles` | Name, phone and account type (`owner`, `workshop`, `dealer`, `service`, `admin`) | `backend/account/profileService.js` |
| `workshops` | Workshops, with address, phone and opening hours; `manager_id` is the account that runs it and may edit its page. Photos in `workshop-photos`, the shopfront first | `backend/workshops/workshopService.js` |
| `workshop_workers` | Who works at which workshop (one workshop per person). Workers can only read its bookings | `backend/workshops/workshopWorkerService.js` |
| `workshop_invites` | Open invite links for new workers: each works once, for 7 days | `backend/workshops/workshopInviteService.js` |
| `bookings` | Service requests from owners to workshops | `backend/workshops/bookingService.js` |
| `quote_requests` | Jobs owners want a price for (photos in `car-photos`), without their name or phone. Open for new quotes for 14 days | `backend/workshops/quoteRequestService.js` |
| `workshop_quotes` | Each workshop's price for a quote request; `chosen` is the one that was booked | `backend/workshops/workshopQuoteService.js` |
| `reviews` | Verified reviews of workshops, car services and sellers: one per completed booking, completed appointment or confirmed purchase (`kind` says which; `reviewee_id` is who is rated) | `backend/reviews/reviewService.js` |
| `listing_purchases` | "I bought this": a buyer says they bought a part or car, the seller confirms (the listing becomes sold), then the buyer can rate the seller | `backend/reviews/listingPurchaseService.js` |
| `car_listings` | Cars for sale (photos in the `car-photos` bucket) | `backend/cars/carListingService.js` |
| `wanted_cars` | Cars members want to buy, at most 20 each | `backend/cars/wantedCarService.js` |
| `listing_reports` | Reports of a car, part or meet (exactly one of them) | `backend/reports/listingReportService.js` |
| `part_listings` | Half-cut and used parts for sale (photos in `part-photos`) | `backend/parts/partListingService.js` |
| `part_alerts` | Chassis codes a member wants parts for, at most 20 each | `backend/parts/partAlertService.js` |
| `garage_cars` | Each owner's cars with road tax, insurance and service dates | `backend/garage/garageCarService.js` |
| `garage_service_records` | Each garage car's service log | `backend/garage/garageServiceRecordService.js` |
| `garage_renewals` | Each garage car's road tax and insurance renewals | `backend/garage/garageRenewalService.js` |
| `passport_entries` | Car Passport: work a workshop confirmed when it completed a booking (photos in `passport-photos`). The owner can only choose its car or remove it | `backend/garage/passportEntryService.js` |
| `car_passports` | Each garage car's plate and chassis number, what its passport shows, its share link and the listing it is on | `backend/garage/carPassportService.js` |
| `partners` | Companies the site links to: licensed car rental companies and marketplaces with more cars for sale. Added by admins | `backend/partners/partnerService.js` |
| `rental_cars`, `rental_bookings` | From when members rented out their own cars. The site no longer uses them and nothing new can be added | none |
| `service_vendors` | Towing, road tax, insurance, inspection and JPJ runner businesses; without a `manager_id` the admins answer for them | `backend/carServices/serviceVendorService.js` |
| `service_appointments` | Appointments with those vendors; a tow can be claimed from insurance | `backend/carServices/serviceAppointmentService.js` |
| `car_meets` | Car meets, touge runs, track days and shows; `going_count` is kept by a trigger | `backend/meets/carMeetService.js` |
| `car_meet_attendees` | Who said "I'm going" to which meet (each person only sees their own) | `backend/meets/carMeetAttendeeService.js` |
| `saved_items` | What each person saved with the heart | `backend/saved/savedItemService.js` |
| `business_applications` | Requests to become a workshop, dealer or car service | `backend/business/businessApplicationService.js` |
| `error_reports` | The problem log: errors from visitors' devices | `backend/shared/errorReportService.js` |
| `notifications` | The bell in the top bar; written only by the `notify_*` triggers | `backend/notifications/notificationService.js` |

Each table has **one service file** in `backend/<module>/` that adds, changes and deletes its rows, so to
see everything the site does with a table, open that file. (`statsService.js` only counts rows for
the numbers on the home page, and `savedItemService.js` reads the saved cars, parts and meets.)

## Rules the database enforces by itself

| Name | Kind | What it does |
|---|---|---|
| `handle_new_user` | trigger on `auth.users` | Creates the profile when someone signs up |
| `set_updated_at` | trigger on most tables | Keeps `updated_at` current on every change |
| `check_booking_time` | triggers on `bookings` | Refuses a new or suggested time that has passed or is already taken at that workshop |
| `workshop_taken_times(id, day)` | function | The time slots already taken at a workshop on one day, without saying who has them |
| `enforce_booking_update` | trigger on `bookings` | Only allows the right status changes for the customer or the workshop |
| `invited_workshop_name(code)` / `join_workshop(code)` | functions | The workshop an invite is for; joining it as a worker, which uses up the invite. Refuses accounts that run a business or already work somewhere |
| `owns_quote_request(id)` | function | Used by the security rules of `workshop_quotes`: true for the owner who asked |
| `limit_quote_requests` | trigger on `quote_requests` | At most 5 requests per person a day |
| `check_workshop_quote` | trigger on `workshop_quotes` | Quotes can only be sent or changed while the request is open, never for your own |
| `apply_quote_to_booking` / `reopen_quote_request` | triggers on `bookings` | Booking a quote copies its car, job and price and stops the request; if the booking is declined or cancelled, it opens again |
| `set_part_seller_type` | trigger on `part_listings` | Sets who is selling (private seller, workshop, dealer, sample) from the seller's account type |
| `sync_seller_type` | trigger on `profiles` | When an account type changes (e.g. a business is approved), their car and part listings follow |
| `check_photo_paths` | triggers on `car_listings`, `part_listings`, `rental_cars`, `business_applications`, `quote_requests` | A listing can only show photos from its owner's own folder |
| `require_application_photo`, `check_workshop_photos` | triggers on `business_applications`, `workshops` | A workshop always has a photo of its shopfront, from its manager's own folder |
| `count_meet_attendees` | trigger on `car_meet_attendees` | Keeps `car_meets.going_count` right |
| `limit_part_alerts` / `limit_wanted_cars` / `limit_error_reports` | triggers on `part_alerts`, `wanted_cars`, `error_reports` | At most 20 alerts and 20 wanted cars per person; at most 200 problem reports per hour, kept for 90 days |
| `set_listing_defaults` | trigger on `car_listings` | Sets dealer / private seller and the 60-day expiry |
| `set_review_details` | trigger on `reviews` | Only allows a review after a completed booking or appointment, an ended rental or a confirmed purchase, never of yourself; fills in what is rated, who is rated and the reviewer's name |
| `refresh_review_ratings` | trigger on `reviews` | Recalculates the rating and review count of the workshop, rental car or service vendor |
| `set_listing_purchase_details` | trigger on `listing_purchases` | Fills in the seller, names and title; refuses your own, sold and sample listings |
| `enforce_listing_purchase_update` / `complete_listing_purchase` | triggers on `listing_purchases` | The seller only confirms or declines; confirming marks the listing sold and declines the other waiting buyers |
| `member_profiles(ids)` | function | The public card of members who list things (name, account type, member since, seller rating), shown as "Listed by" |
| `is_admin()` | function | Used by the security rules for admin-only actions |
| `approve_business_application(id)` / `reject_business_application(id, note)` | functions | Admin decisions on business applications; approving creates the workshop or car service page |
| `complete_booking(id, work_done, mileage_km, photo_paths)` | function | The workshop completes a confirmed booking and writes the work in the customer's Car Passport. The garage car with the booking's car name gets it; otherwise the customer chooses. No entry for the manager's own car |
| `car_passport(code, listing_id, own_car_id)` | function | The only way others read a Car Passport: by share link or live listing, without what the owner does not share. Costs are never included |
| `hand_over_car_passport(listing_id)` | function | Moves the garage car and its history to the confirmed buyer of the listing. Costs, the note, renewals and sharing choices do not go with it |
| `is_passport_photo(path)` | function | Used by the security rules of the `passport-photos` bucket: once an entry shows a photo, only the car's owner can delete it |
| `sync_garage_car_expiry` | trigger on `garage_renewals` | Sets the car's road tax or insurance expiry to its latest renewal (or back to the date before it, when the last one is removed) |
| `remember_previous_expiry` | trigger on `garage_renewals` | Notes the expiry date the car had before each renewal, to go back to |
| `set_rental_booking_details` | trigger on `rental_bookings` | Checks a new rental request (dates, own car, already booked, offer at most 50% off) and works out the days and price |
| `enforce_rental_booking_update` | trigger on `rental_bookings` | Owner accepts or rejects a waiting request, or backs out before pick-up; renter cancels before pick-up. Nothing else |
| `reject_overlapping_rental_requests` | trigger on `rental_bookings` | Accepting one request declines the other waiting ones for the same time |
| `rental_bookings_no_overlap` | rule on `rental_bookings` | Two accepted rentals of the same car can never overlap |
| `rental_car_booked_times(car_id)` | function | When a car is already booked, without saying who booked it |
| `is_wanted_car(wanted, ...)` | function | The one place that decides if a car is what someone wants. Takes the car's details one by one, so a partner's cars can be checked with it too |
| `wanted_car_matches(id)` | function | The cars for sale now that match one of your wanted cars |
| `notify_wanted_cars` | trigger on `car_listings` | Tells members when a car they want is posted, or changes so that it matches (e.g. a lower price) |
| `set_service_appointment_details` | trigger on `service_appointments` | Checks the time (a tow can be as soon as possible), the location for a tow, the insurer for a claim, and copies the vendor's price |
| `enforce_service_appointment_update` | trigger on `service_appointments` | Vendor (or admin) confirms, declines (also after confirming) or completes; customer cancels while it waits, or before the time once confirmed |
| `can_manage_service_vendor(id)` | function | True for the vendor's manager and for admins |
| `delete_my_account()` | function | Deletes the logged-in account, everything it owns and the business it runs, and tells that business's customers |
| `notify_*` | triggers on `profiles`, `bookings`, `reviews`, `car_meet_attendees`, `saved_items`, `business_applications`, `listing_reports`, `part_listings`, `car_meets`, `rental_cars`, `rental_bookings`, `service_appointments`, `listing_purchases`, `quote_requests`, `workshop_quotes` | Write a notification for the person who should hear about it (the `kind` column says which) |
| `notify(...)` / `notify_admins(...)` / `notify_service_vendor(...)` | functions | Used by those triggers to write one notification, one per admin, or one to whoever answers for a car service |
| `seller_type_of`, `booking_time_label`, `rental_time_label`, `listing_purchase_link` | functions | Small helpers the triggers above share: an account's seller type, a time in words, a link |

## Security

Every table has **row level security** switched on: a policy says who may read, add, change or
delete rows (for example "Users can update their own cars"). Policies are named in plain English, so
Supabase > Authentication > Policies reads like a list of rules. Where only some columns may be
changed, the migration says so with `grant update (...)`.

## Naming

- Tables: plural, `snake_case` (`car_listings`). Link columns: `<thing>_id` (`car_listing_id`).
- Dates: `*_date` for a calendar day (`service_date`), `*_at` for an exact moment (`created_at`).
- Money: whole Ringgit in an `integer` (`price`, `cost`).
- Indexes: `<table>_<columns>_idx`. Triggers: `<table>_<what it does>` (`car_meets_set_updated_at`);
  only the sign-up trigger keeps Supabase's usual name, `on_auth_user_created`.
- Migrations: `YYYYMMDDHHMMSS_<what it does>.sql`, never edited after they have been run; a change
  is always a new migration.
