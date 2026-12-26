-- Housekeeping, no change to what the site does:
--   1) Indexes on the links that had none, so removing an account or a listing stays fast.
--   2) Two indexes removed, because another index on the same table already does their job.
--   3) Leftover names from when listing_reports was called car_listing_reports, and index names
--      that did not say which columns they cover (<table>_<columns>_idx).

-- ---------- 1) MISSING INDEXES ----------
create index if not exists listing_reports_reporter_id_idx on public.listing_reports (reporter_id);
create index if not exists error_reports_user_id_idx on public.error_reports (user_id);
create index if not exists saved_items_car_listing_id_idx on public.saved_items (car_listing_id);
create index if not exists saved_items_part_listing_id_idx on public.saved_items (part_listing_id);
create index if not exists saved_items_car_meet_id_idx on public.saved_items (car_meet_id);

-- ---------- 2) DOUBLE INDEXES ----------
-- "One report per person per car" already has an index that starts with car_listing_id.
drop index if exists public.car_listing_reports_car_listing_id_idx;
-- bookings_workshop_day_idx (renamed below) starts with workshop_id too.
drop index if exists public.bookings_workshop_id_idx;

-- ---------- 3) NAMES ----------
alter index if exists public.bookings_workshop_day_idx
  rename to bookings_workshop_id_preferred_date_idx;
alter index if exists public.service_appointments_vendor_idx
  rename to service_appointments_service_vendor_id_appointment_at_idx;
alter index if exists public.listing_purchases_part_buyer_idx
  rename to listing_purchases_part_listing_id_buyer_id_idx;
alter index if exists public.listing_purchases_car_buyer_idx
  rename to listing_purchases_car_listing_id_buyer_id_idx;
alter index if exists public.saved_items_car_listing_idx
  rename to saved_items_user_id_car_listing_id_idx;
alter index if exists public.saved_items_part_listing_idx
  rename to saved_items_user_id_part_listing_id_idx;
alter index if exists public.saved_items_car_meet_idx
  rename to saved_items_user_id_car_meet_id_idx;

-- The rules (constraints) of listing_reports that still carry the old table name.
do $$
declare
  rule record;
begin
  for rule in
    select conname as name
    from pg_constraint
    where conrelid = 'public.listing_reports'::regclass
      and conname like 'car\_listing\_reports\_%'
  loop
    execute format(
      'alter table public.listing_reports rename constraint %I to %I',
      rule.name, regexp_replace(rule.name, '^car_', ''));
  end loop;
end;
$$;
