-- Makes the database easier to look after as the site grows:
--   1) A problem log (error_reports): every unexpected error on a visitor's device is saved here.
--   2) Indexes on the links that pages look up often, so they stay fast with many rows.
--   3) Leftover names from the old table names (parts, listing_reports) renamed to match.
--   4) A plain-English description on every table and on the less obvious columns.
--      Supabase shows them in the Table Editor, so anyone opening the database sees what is what.


-- ---------- 1) PROBLEM LOG ----------
create table public.error_reports (
  id          bigint generated always as identity primary key,
  user_id     uuid default auth.uid() references auth.users (id) on delete set null, -- empty for visitors
  source      text not null check (char_length(source) between 1 and 120),          -- e.g. "NewCarListingView: handleSubmit"
  message     text not null check (char_length(message) <= 500),
  details     text not null default '' check (char_length(details) <= 2000),        -- error code, hint or stack
  page        text not null default '' check (char_length(page) <= 300),            -- e.g. "/cars/new"
  user_agent  text not null default '' check (char_length(user_agent) <= 300),      -- browser and device
  created_at  timestamptz not null default now()
);

create index error_reports_created_at_idx on public.error_reports (created_at desc);

alter table public.error_reports enable row level security;

-- Anyone (also visitors who are not logged in) can send a report, only as themselves.
create policy "Anyone can report a problem"
  on public.error_reports for insert
  to anon, authenticated
  with check (user_id is null or user_id = auth.uid());

create policy "Admins can read problem reports"
  on public.error_reports for select
  to authenticated
  using (public.is_admin());

create policy "Admins can clear problem reports"
  on public.error_reports for delete
  to authenticated
  using (public.is_admin());


-- ---------- 2) INDEXES FOR LINKS THAT ARE LOOKED UP OFTEN ----------
create index car_listing_reports_car_listing_id_idx on public.car_listing_reports (car_listing_id);
create index car_meets_user_id_idx on public.car_meets (user_id);
create index car_meet_attendees_user_id_idx on public.car_meet_attendees (user_id); -- "meets I am going to"
create index garage_service_records_user_id_idx on public.garage_service_records (user_id);
create index saved_items_user_id_idx on public.saved_items (user_id, created_at desc);
create index business_applications_user_id_idx on public.business_applications (user_id);
create index part_listings_created_at_idx on public.part_listings (created_at desc);


-- ---------- 3) LEFTOVER OLD NAMES ----------
-- The tables "parts" and "listing_reports" were renamed earlier; their counters and rules kept the
-- old names. Renamed so an error message always names a table that exists.
alter sequence if exists public.parts_id_seq rename to part_listings_id_seq;
alter sequence if exists public.listing_reports_id_seq rename to car_listing_reports_id_seq;

do $$
declare
  rule record;
  new_name text;
begin
  for rule in
    select con.conname as name, rel.relname as table_name
    from pg_constraint con
    join pg_class rel on rel.oid = con.conrelid
    join pg_namespace ns on ns.oid = rel.relnamespace
    where ns.nspname = 'public'
      and (
        (rel.relname = 'part_listings' and con.conname like 'parts\_%')
        or (rel.relname = 'car_listing_reports' and con.conname like 'listing\_reports\_%')
      )
  loop
    new_name := regexp_replace(rule.name, '^listing_reports_listing_id', 'car_listing_reports_car_listing_id');
    new_name := regexp_replace(new_name, '^(parts|listing_reports)_', rule.table_name || '_');
    if new_name <> rule.name and not exists (select 1 from pg_constraint where conname = new_name) then
      execute format('alter table public.%I rename constraint %I to %I', rule.table_name, rule.name, new_name);
    end if;
  end loop;
end
$$;


-- ---------- 4) DESCRIPTIONS ----------
comment on table public.profiles is
  'One row per account: the name shown on the site, a phone number for forms, and the account type.';
comment on column public.profiles.role is
  'owner (car owner, the default), workshop, dealer or admin. Changed only by an admin approving a business.';

comment on table public.workshops is
  'Workshops that can be booked. manager_id is the account that runs it (set when an admin approves it).';
comment on column public.workshops.rating is
  'Average of its reviews, kept up to date by the refresh_workshop_rating trigger.';

comment on table public.bookings is
  'Service requests from car owners to workshops. Allowed status changes are checked by enforce_booking_update.';
comment on column public.bookings.status is
  'pending -> confirmed / declined / rescheduled (new time in proposed_*) -> completed, or cancelled by the owner.';

comment on table public.reviews is
  'Verified reviews: one per completed booking, written by the customer of that booking.';

comment on table public.car_listings is
  'Cars for sale. Photos are in the car-photos storage bucket (photo_paths, first = cover).';
comment on column public.car_listings.price is 'Asking price in whole Ringgit (RM).';
comment on column public.car_listings.expires_at is
  'Hidden from visitors after this date (60 days); renewing sets it 60 days ahead again.';

comment on table public.car_listing_reports is
  'Reports of suspicious car listings, handled by admins on the Admin page.';

comment on table public.part_listings is
  'Half-cut and used parts for sale. Photos are in the part-photos bucket. user_id is empty for sample parts.';
comment on column public.part_listings.price is 'Asking price in whole Ringgit (RM).';

comment on table public.garage_cars is
  'The cars each owner keeps in "My garage", with road tax, insurance and next service dates for reminders.';

comment on table public.garage_service_records is
  'Each garage car''s service and modification log.';
comment on column public.garage_service_records.cost is 'What it cost in whole Ringgit (RM), if given.';

comment on table public.car_meets is
  'Car meets, touge runs, track days and car shows posted by members.';

comment on table public.car_meet_attendees is
  'Who said "I''m going" to which car meet (one row per person per meet).';

comment on table public.business_applications is
  'Requests to become a workshop or dealer. approve_business_application / reject_business_application decide them.';

comment on table public.saved_items is
  'What each person saved with the heart: exactly one of a car listing, a part listing or a car meet.';

comment on table public.error_reports is
  'Problem log: unexpected errors from visitors'' devices (source = where in the code). Read on the Admin page.';
