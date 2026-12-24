-- Visitors could report a suspicious car for sale. The same now works for parts, cars for rent and
-- meets: car_listing_reports becomes listing_reports, where each report is about exactly one of
-- the four. Admins can remove the reported thing or dismiss the report.

-- ---------- 1) ONE TABLE FOR EVERY KIND ----------
alter table public.car_listing_reports rename to listing_reports;
alter index public.car_listing_reports_pkey rename to listing_reports_pkey;
alter sequence if exists public.car_listing_reports_id_seq rename to listing_reports_id_seq;

alter table public.listing_reports
  alter column car_listing_id drop not null,
  add column part_listing_id bigint references public.part_listings (id) on delete cascade,
  add column rental_car_id   bigint references public.rental_cars (id) on delete cascade,
  add column car_meet_id     bigint references public.car_meets (id) on delete cascade,
  add constraint listing_reports_one_kind_check
    check (num_nonnulls(car_listing_id, part_listing_id, rental_car_id, car_meet_id) = 1),
  -- one report per person for each thing (the car listing already had this rule)
  add constraint listing_reports_part_once unique (part_listing_id, reporter_id),
  add constraint listing_reports_rental_once unique (rental_car_id, reporter_id),
  add constraint listing_reports_meet_once unique (car_meet_id, reporter_id);

-- A new reason, for photos or words that do not belong on the site.
alter table public.listing_reports drop constraint if exists car_listing_reports_reason_check;
alter table public.listing_reports drop constraint if exists listing_reports_reason_check;
alter table public.listing_reports add constraint listing_reports_reason_check
  check (reason in ('scam', 'fake_listing', 'already_sold', 'wrong_information', 'offensive', 'other'));

comment on table public.listing_reports is
  'Reports of suspicious cars, parts, rental cars and meets (exactly one of the four), handled by admins on the Admin page.';

revoke insert on public.listing_reports from anon, authenticated;
grant insert (car_listing_id, part_listing_id, rental_car_id, car_meet_id, reason, details)
  on public.listing_reports to authenticated;

-- ---------- 2) ADMINS CAN SEE AND REMOVE WHAT WAS REPORTED ----------
-- (They already could for cars for sale, and could already delete meets.)
create policy "Admins can read all part listings"
  on public.part_listings for select using (public.is_admin());
create policy "Admins can delete part listings"
  on public.part_listings for delete using (public.is_admin());
create policy "Admins can delete part photos"
  on storage.objects for delete using (bucket_id = 'part-photos' and public.is_admin());
create policy "Admins can read all rental cars"
  on public.rental_cars for select using (public.is_admin());
create policy "Admins can delete rental cars"
  on public.rental_cars for delete using (public.is_admin());

-- ---------- 3) THE MESSAGE TO ADMINS ----------
alter trigger car_listing_reports_notify_admins on public.listing_reports
  rename to listing_reports_notify_admins;

create or replace function public.notify_listing_reported()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  kind text;
  title text;
begin
  if new.car_listing_id is not null then
    kind := 'car for sale';
    select c.title into title from public.car_listings c where c.id = new.car_listing_id;
  elsif new.part_listing_id is not null then
    kind := 'part';
    select p.title into title from public.part_listings p where p.id = new.part_listing_id;
  elsif new.rental_car_id is not null then
    kind := 'car for rent';
    select r.title into title from public.rental_cars r where r.id = new.rental_car_id;
  else
    kind := 'meet';
    select m.title into title from public.car_meets m where m.id = new.car_meet_id;
  end if;

  perform public.notify_admins(
    'listing_reported',
    'A ' || kind || ' was reported',
    title || ' · ' || replace(new.reason, '_', ' '),
    '/admin');
  return new;
end;
$$;
