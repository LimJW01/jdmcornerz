-- Closes the gaps found in a review of the whole site before going public:
--   1) Who goes to a meet is private; only the number is public.
--   2) The website can only fill in the columns people type in (not dates, counts or ratings).
--   3) A listing can only show photos from its seller's own folder, and nobody can list other
--      people's photo files.
--   4) A dealer's older car listings get the dealer label too, like their parts already did.
--   5) Bookings cannot be made for a time that has passed or that is already taken, also when the
--      workshop suggests a time or two people ask at the same moment.
--   6) Renters are told when a car they booked is removed.
--   7) Display names have a sensible length, and the problem log cannot fill up the database.
--   8) Sellers can delete a listing (or their account) after confirming who bought it.


-- ---------- 1) WHO GOES TO A MEET ----------
alter table public.car_meets add column going_count integer not null default 0;

comment on column public.car_meets.going_count is
  'How many people are going, kept up to date by the count_meet_attendees trigger';

update public.car_meets m
set going_count = (select count(*) from public.car_meet_attendees a where a.car_meet_id = m.id);

create function public.count_meet_attendees()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    update public.car_meets set going_count = going_count + 1 where id = new.car_meet_id;
  else
    update public.car_meets set going_count = going_count - 1 where id = old.car_meet_id;
  end if;
  return null;
end;
$$;

create trigger car_meet_attendees_count
  after insert or delete on public.car_meet_attendees
  for each row execute function public.count_meet_attendees();

drop policy "Anyone can read car meet attendees" on public.car_meet_attendees;
create policy "Users can see which meets they are going to"
  on public.car_meet_attendees for select
  to authenticated
  using (auth.uid() = user_id);


-- ---------- 2) ONLY THE COLUMNS PEOPLE TYPE IN ----------
-- Everything else (who made it, when, ratings, counts) is filled in by the database.
revoke insert on public.car_listings, public.part_listings, public.car_meets, public.bookings,
  public.reviews from anon, authenticated;
revoke update on public.car_meets from anon, authenticated;

grant insert (
  seller_name, contact_phone, title, brand, model, chassis, year, mileage_km, price,
  transmission, state, description, photo_paths
) on public.car_listings to authenticated;

grant insert (
  seller_name, contact_phone, title, category, brand, chassis, engine, grade, state, price,
  includes, description, photo_paths
) on public.part_listings to authenticated;

grant insert (organiser_name, meet_type, title, starts_at, venue, area, state, description)
  on public.car_meets to authenticated;
grant update (organiser_name, meet_type, title, starts_at, venue, area, state, description)
  on public.car_meets to authenticated;

grant insert (
  workshop_id, customer_name, contact_phone, car_name, problem, preferred_date, preferred_time
) on public.bookings to authenticated;

grant insert (
  booking_id, rental_booking_id, service_appointment_id, listing_purchase_id, rating, comment
) on public.reviews to authenticated;


-- ---------- 3) PHOTOS ----------
-- Photos are stored as "<seller's id>/<random name>.jpg". Without this check, someone could put
-- another member's photo in their own listing, and removing that listing would delete the photo.
create function public.check_photo_paths()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if exists (
    select 1 from unnest(new.photo_paths) as path where path not like new.user_id || '/%'
  ) then
    raise exception 'A listing can only show photos its owner uploaded';
  end if;
  return new;
end;
$$;

create trigger car_listings_check_photo_paths
  before insert or update of photo_paths on public.car_listings
  for each row execute function public.check_photo_paths();
create trigger part_listings_check_photo_paths
  before insert or update of photo_paths on public.part_listings
  for each row execute function public.check_photo_paths();
create trigger rental_cars_check_photo_paths
  before insert or update of photo_paths on public.rental_cars
  for each row execute function public.check_photo_paths();

-- The photos themselves stay public (the buckets are), but a list of every file is not.
drop policy "Anyone can view car photos" on storage.objects;
drop policy "Anyone can view part photos" on storage.objects;
create policy "Owners and admins can list photo files"
  on storage.objects for select
  to authenticated
  using (
    bucket_id in ('car-photos', 'part-photos')
    and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin())
  );


-- ---------- 4) THE DEALER LABEL ON OLDER CAR LISTINGS ----------
drop trigger profiles_sync_part_seller_type on public.profiles;
drop function public.sync_part_seller_type();

create function public.sync_seller_type()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.role is distinct from old.role then
    update public.part_listings
    set seller_type = public.seller_type_of(new.id)
    where user_id = new.id;
    update public.car_listings
    set seller_type = case new.role when 'dealer' then 'dealer' else 'individual' end
    where user_id = new.id;
  end if;
  return new;
end;
$$;

create trigger profiles_sync_seller_type
  after update of role on public.profiles
  for each row execute function public.sync_seller_type();

update public.car_listings c
set seller_type = 'dealer'
from public.profiles p
where p.id = c.user_id and p.role = 'dealer' and c.seller_type <> 'dealer';

-- Only the triggers need it; asking for any account's type is nobody's business.
revoke execute on function public.seller_type_of(uuid) from public, anon, authenticated;


-- ---------- 5) BOOKING TIMES ----------
drop trigger bookings_check_time_free on public.bookings;
drop function public.check_booking_time_free();

-- Runs for a new request (the time the customer asks for) and when the workshop suggests a time.
create function public.check_booking_time()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  wanted_date date := case when new.status = 'rescheduled' then new.proposed_date else new.preferred_date end;
  wanted_time time := case when new.status = 'rescheduled' then new.proposed_time else new.preferred_time end;
begin
  if (wanted_date + wanted_time) at time zone 'Asia/Kuala_Lumpur' <= now() then
    raise exception 'That time has already passed. Please pick a later one';
  end if;

  -- One at a time per workshop, so two people cannot take the same slot at the same moment.
  perform pg_advisory_xact_lock(hashtext('bookings'), new.workshop_id::int);
  if exists (
    select 1 from public.bookings b
    where b.workshop_id = new.workshop_id
      and b.id <> new.id
      and (
        (b.status in ('pending', 'confirmed') and b.preferred_date = wanted_date and b.preferred_time = wanted_time)
        or (b.status = 'rescheduled' and b.proposed_date = wanted_date and b.proposed_time = wanted_time)
      )
  ) then
    raise exception 'That time was just taken. Please pick another slot';
  end if;
  return new;
end;
$$;

create trigger bookings_check_new_time
  before insert on public.bookings
  for each row when (new.status = 'pending')
  execute function public.check_booking_time();
create trigger bookings_check_suggested_time
  before update on public.bookings
  for each row when (new.status = 'rescheduled' and old.status <> 'rescheduled')
  execute function public.check_booking_time();


-- ---------- 6) REMOVED RENTAL CARS ----------
-- Removing a car also removes its bookings, so tell everyone who was still waiting or booked.
create function public.notify_rental_car_removed()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.notify(
    b.user_id,
    'rental_cancelled',
    old.title || ' is no longer for rent',
    'Your ' || case b.status when 'accepted' then 'booking' else 'request' end || ' for '
      || public.rental_time_label(b.pickup_at) || ' is cancelled. Take a look at the other cars.',
    '/rentals')
  from public.rental_bookings b
  where b.rental_car_id = old.id and b.status in ('pending', 'accepted') and b.return_at > now();
  return old;
end;
$$;

create trigger rental_cars_notify_removed
  before delete on public.rental_cars
  for each row execute function public.notify_rental_car_removed();


-- ---------- 7) NAMES AND THE PROBLEM LOG ----------
update public.profiles set display_name = left(display_name, 60) where char_length(display_name) > 60;
alter table public.profiles
  add constraint profiles_display_name_check check (char_length(display_name) <= 60);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, left(trim(coalesce(new.raw_user_meta_data ->> 'display_name', '')), 60));
  return new;
end;
$$;

-- Reports older than 90 days are cleared, and at most 200 are kept per hour: anyone can send one,
-- so without a limit a broken page (or a prankster) could fill the database.
create function public.limit_error_reports()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.error_reports where created_at < now() - interval '90 days';
  if (select count(*) from public.error_reports where created_at > now() - interval '1 hour') >= 200 then
    return null; -- quietly skipped
  end if;
  return new;
end;
$$;

create trigger error_reports_limit
  before insert on public.error_reports
  for each row execute function public.limit_error_reports();


-- ---------- 8) DELETING A SOLD LISTING ----------
-- Deleting a listing empties the link to it in listing_purchases. That is a change too, so the old
-- version of this rule refused it, and the listing could not be deleted.
create or replace function public.enforce_listing_purchase_update()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status = old.status then
    return new;
  end if;
  if old.status <> 'pending' or new.status not in ('confirmed', 'declined') then
    raise exception 'This purchase has already been answered';
  end if;
  return new;
end;
$$;
