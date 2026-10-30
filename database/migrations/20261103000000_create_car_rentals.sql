-- Car rentals: owners offer their cars for rent; other members request dates and times, at the
-- listed price or with their own offer, and the owner accepts or rejects.
--
--   rental_cars      the cars offered for rent (photos in the existing "car-photos" bucket)
--   rental_bookings  rental requests, from "pending" to "accepted", "rejected" or "cancelled"
--
-- The database itself works out the price, checks the dates and offers, and makes sure two
-- accepted bookings for the same car can never overlap.

-- Lets one rule compare a car's id and its booked time together (for "no overlapping bookings").
create extension if not exists btree_gist with schema extensions;

-- ---------- RENTAL CARS ----------
create table public.rental_cars (
  id                bigint generated always as identity primary key,
  user_id           uuid not null default auth.uid() references auth.users (id) on delete cascade, -- the owner
  owner_name        text not null check (char_length(owner_name) between 1 and 60),
  contact_phone     text not null check (char_length(contact_phone) between 7 and 20),
  title             text not null check (char_length(title) between 3 and 100),
  brand             text not null check (char_length(brand) between 1 and 40),
  model             text not null check (char_length(model) between 1 and 60),
  chassis           text not null default '' check (char_length(chassis) <= 20),
  year              smallint not null check (year between 1950 and 2100),
  transmission      text not null check (transmission in ('manual', 'automatic')),
  seats             smallint not null check (seats between 2 and 9),
  state             text not null check (char_length(state) between 1 and 40),
  pickup_area       text not null check (char_length(pickup_area) between 2 and 80), -- e.g. Bangsar, near the LRT
  daily_rate        integer not null check (daily_rate between 1 and 100000),           -- whole Ringgit a day
  deposit           integer not null default 0 check (deposit between 0 and 1000000),   -- refundable, paid to the owner
  min_days          smallint not null default 1 check (min_days between 1 and 30),
  daily_km_limit    integer check (daily_km_limit between 1 and 5000),                  -- empty means unlimited
  description       text not null default '' check (char_length(description) <= 3000),
  photo_paths       text[] not null default '{}' check (cardinality(photo_paths) <= 8),
  is_available      boolean not null default true,                                    -- false = paused by the owner
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create index rental_cars_user_id_idx on public.rental_cars (user_id);
create index rental_cars_created_at_idx on public.rental_cars (created_at desc);

create trigger rental_cars_set_updated_at
  before update on public.rental_cars
  for each row execute function public.set_updated_at();

comment on table public.rental_cars is 'Cars offered for rent by their owners';
comment on column public.rental_cars.daily_rate is 'Price per day in whole Ringgit';
comment on column public.rental_cars.deposit is 'Refundable deposit in whole Ringgit, paid to the owner at pick-up';
comment on column public.rental_cars.daily_km_limit is 'Kilometres allowed per day; empty means unlimited';
comment on column public.rental_cars.is_available is 'False while the owner has paused the car';

alter table public.rental_cars enable row level security;

-- READ: everyone sees available cars; owners also see their paused ones.
create policy "Anyone can read available rental cars, owners can read their own"
  on public.rental_cars for select
  using (is_available or auth.uid() = user_id);

create policy "Users can list their own cars for rent"
  on public.rental_cars for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Owners can update their own rental cars"
  on public.rental_cars for update
  to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Owners can delete their own rental cars"
  on public.rental_cars for delete
  to authenticated
  using (auth.uid() = user_id);

-- The owner can change everything they typed in, the photos and the pause switch; not who owns it.
revoke update on public.rental_cars from anon, authenticated;
grant update (
  owner_name, contact_phone, title, brand, model, chassis, year, transmission, seats, state,
  pickup_area, daily_rate, deposit, min_days, daily_km_limit, description, photo_paths, is_available
) on public.rental_cars to authenticated;

-- ---------- RENTAL BOOKINGS ----------
create table public.rental_bookings (
  id              bigint generated always as identity primary key,
  rental_car_id   bigint not null references public.rental_cars (id) on delete cascade,
  user_id         uuid   not null default auth.uid() references auth.users (id) on delete cascade, -- the renter
  renter_name     text not null check (char_length(renter_name) between 1 and 60),
  contact_phone   text not null check (char_length(contact_phone) between 7 and 20),
  pickup_at       timestamptz not null,
  return_at       timestamptz not null,
  days            smallint not null default 1,        -- filled in by the trigger
  listed_total    integer  not null default 0,        -- days x daily rate, filled in by the trigger
  offer_total     integer check (offer_total > 0),    -- the renter's offer; empty = the listed price
  agreed_total    integer,                            -- set when the owner accepts
  renter_note     text not null default '' check (char_length(renter_note) <= 500),
  owner_note      text not null default '' check (char_length(owner_note) <= 500),
  status          text not null default 'pending'
                  check (status in ('pending', 'accepted', 'rejected', 'cancelled')),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  check (return_at > pickup_at),

  -- Two accepted bookings of the same car can never overlap in time.
  constraint rental_bookings_no_overlap exclude using gist (
    rental_car_id with =,
    tstzrange(pickup_at, return_at) with &&
  ) where (status = 'accepted')
);

create index rental_bookings_rental_car_id_idx on public.rental_bookings (rental_car_id, pickup_at);
create index rental_bookings_user_id_idx on public.rental_bookings (user_id, pickup_at desc);

comment on table public.rental_bookings is
  'Rental requests: the renter picks the times and may make an offer; the owner accepts or rejects';
comment on column public.rental_bookings.listed_total is 'Days x daily rate at the time of the request';
comment on column public.rental_bookings.offer_total is 'The renter''s offer for the whole rental; empty means the listed price';
comment on column public.rental_bookings.agreed_total is 'The price agreed when the owner accepted';

alter table public.rental_bookings enable row level security;

-- READ: the renter and the car's owner.
create policy "Renters and car owners can read rental bookings"
  on public.rental_bookings for select
  to authenticated
  using (
    auth.uid() = user_id
    or exists (select 1 from public.rental_cars c where c.id = rental_car_id and c.user_id = auth.uid())
  );

create policy "Users can request rentals as themselves"
  on public.rental_bookings for insert
  to authenticated
  with check (auth.uid() = user_id);

-- CHANGE: the renter or the owner, and only the moves the trigger below allows.
create policy "Renters and car owners can update rental bookings"
  on public.rental_bookings for update
  to authenticated
  using (
    auth.uid() = user_id
    or exists (select 1 from public.rental_cars c where c.id = rental_car_id and c.user_id = auth.uid())
  );

revoke update on public.rental_bookings from anon, authenticated;
grant update (status, owner_note) on public.rental_bookings to authenticated;

-- A new request: check it and work out the price. The website cannot set the price or status.
create function public.set_rental_booking_details()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  car public.rental_cars;
begin
  select * into car from public.rental_cars where id = new.rental_car_id;

  if car.id is null or not car.is_available then
    raise exception 'This car is not available for rent right now';
  end if;
  if car.user_id = auth.uid() then
    raise exception 'You cannot rent your own car';
  end if;
  if new.pickup_at < now() then
    raise exception 'The pick-up time must be in the future';
  end if;

  -- Every started 24 hours counts as a day.
  new.days := ceil(extract(epoch from (new.return_at - new.pickup_at)) / 86400);
  if new.days < car.min_days then
    raise exception 'This car is rented for at least % days', car.min_days;
  end if;
  if new.days > 30 then
    raise exception 'A rental can be up to 30 days';
  end if;

  if exists (
    select 1 from public.rental_bookings b
    where b.rental_car_id = new.rental_car_id and b.status = 'accepted'
      and tstzrange(b.pickup_at, b.return_at) && tstzrange(new.pickup_at, new.return_at)
  ) then
    raise exception 'The car is already booked for part of that time';
  end if;

  new.listed_total := new.days * car.daily_rate;
  if new.offer_total >= new.listed_total then
    new.offer_total := null; -- not an offer, just the listed price
  elsif new.offer_total < ceil(new.listed_total * 0.5) then
    raise exception 'An offer can be at most 50%% below the listed price';
  end if;

  new.status := 'pending';
  new.agreed_total := null;
  new.owner_note := '';
  return new;
end;
$$;

create trigger rental_bookings_set_details
  before insert on public.rental_bookings
  for each row execute function public.set_rental_booking_details();

-- Who may change what:
--   owner   pending -> accepted (before the pick-up time; the price becomes the offer, or the
--           listed price) or rejected
--   renter  pending or accepted -> cancelled, before the pick-up time
create function public.enforce_rental_booking_update()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  is_renter boolean := old.user_id = auth.uid();
  is_owner boolean := exists (
    select 1 from public.rental_cars c where c.id = old.rental_car_id and c.user_id = auth.uid()
  );
begin
  new.updated_at := now();

  -- Changes made in the Supabase dashboard (no logged-in user) are always allowed.
  if auth.uid() is null then
    return new;
  end if;

  if not is_owner and new.owner_note is distinct from old.owner_note then
    raise exception 'Only the owner can write the owner''s note';
  end if;

  if is_owner and old.status = 'pending' and new.status = 'accepted' and old.pickup_at > now() then
    new.agreed_total := coalesce(old.offer_total, old.listed_total);
    return new;
  end if;
  if is_owner and old.status = 'pending' and new.status = 'rejected' then
    return new;
  end if;
  if is_renter and old.status in ('pending', 'accepted') and new.status = 'cancelled'
     and old.pickup_at > now() then
    return new;
  end if;

  raise exception 'This booking change is not allowed';
end;
$$;

create trigger rental_bookings_enforce_update
  before update on public.rental_bookings
  for each row execute function public.enforce_rental_booking_update();

-- Once a request is accepted, other waiting requests for an overlapping time are rejected for the
-- owner, so nobody keeps waiting for a car that is already taken.
create function public.reject_overlapping_rental_requests()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.status = 'accepted' and old.status <> 'accepted' then
    update public.rental_bookings b
    set status = 'rejected',
        owner_note = 'The car was booked by someone else for this time.'
    where b.rental_car_id = new.rental_car_id
      and b.id <> new.id
      and b.status = 'pending'
      and tstzrange(b.pickup_at, b.return_at) && tstzrange(new.pickup_at, new.return_at);
  end if;
  return null;
end;
$$;

create trigger rental_bookings_reject_overlapping
  after update of status on public.rental_bookings
  for each row execute function public.reject_overlapping_rental_requests();

-- The times a car is already booked (accepted and not yet over), without any personal details,
-- so renters can see when it is free.
create function public.rental_car_booked_times(car_id bigint)
returns table (pickup_at timestamptz, return_at timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  select b.pickup_at, b.return_at
  from public.rental_bookings b
  where b.rental_car_id = car_id and b.status = 'accepted' and b.return_at > now()
  order by b.pickup_at;
$$;

grant execute on function public.rental_car_booked_times(bigint) to anon, authenticated;

-- ---------- NOTIFICATIONS ----------
alter table public.notifications drop constraint notifications_kind_check;
alter table public.notifications add constraint notifications_kind_check check (kind in (
  'welcome', 'booking_new', 'booking_update', 'booking_customer', 'review_new',
  'meet_going', 'item_saved', 'application_new', 'application_decided', 'listing_reported',
  'rental_request', 'rental_update', 'rental_cancelled'));

-- "Fri, 6 Nov, 10:00 am" in Malaysian time, for messages.
create function public.rental_time_label(moment timestamptz)
returns text
language sql
stable
set search_path = ''
as $$
  select to_char(moment at time zone 'Asia/Kuala_Lumpur', 'Dy, FMDD Mon, FMHH12:MI am');
$$;

-- A new request: the owner hears about it, with the offer if there is one.
create function public.notify_rental_requested()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  car public.rental_cars;
begin
  select * into car from public.rental_cars where id = new.rental_car_id;
  perform public.notify(
    car.user_id,
    'rental_request',
    new.renter_name || case when new.offer_total is null then ' wants to rent ' else ' made an offer for ' end
      || car.title,
    new.days || (case when new.days = 1 then ' day' else ' days' end) || ' from '
      || public.rental_time_label(new.pickup_at) || ' · '
      || case when new.offer_total is null then 'RM ' || new.listed_total
              else 'Offer RM ' || new.offer_total || ' (listed RM ' || new.listed_total || ')' end,
    '/rentals/mine');
  return new;
end;
$$;

create trigger rental_bookings_notify_owner
  after insert on public.rental_bookings
  for each row execute function public.notify_rental_requested();

-- A decision or a cancellation: the other side hears about it.
create function public.notify_rental_status_changed()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  car public.rental_cars;
begin
  if new.status = old.status then
    return new;
  end if;
  select * into car from public.rental_cars where id = new.rental_car_id;

  if new.status = 'cancelled' then
    perform public.notify(
      car.user_id,
      'rental_cancelled',
      new.renter_name || ' cancelled their rental of ' || car.title,
      public.rental_time_label(new.pickup_at) || ' to ' || public.rental_time_label(new.return_at),
      '/rentals/mine');
  elsif new.status = 'accepted' then
    perform public.notify(
      new.user_id,
      'rental_update',
      case when new.offer_total is null then car.owner_name || ' accepted your booking of ' || car.title
           else car.owner_name || ' accepted your offer for ' || car.title end,
      public.rental_time_label(new.pickup_at) || ' · RM ' || new.agreed_total || ' agreed'
        || coalesce('. "' || nullif(new.owner_note, '') || '"', ''),
      '/rentals/mine?tab=trips');
  elsif new.status = 'rejected' then
    perform public.notify(
      new.user_id,
      'rental_update',
      car.owner_name || ' declined your ' || case when new.offer_total is null then 'request' else 'offer' end
        || ' for ' || car.title,
      coalesce('"' || nullif(new.owner_note, '') || '"', 'Try other dates, or another car.'),
      '/rentals/mine?tab=trips');
  end if;
  return new;
end;
$$;

create trigger rental_bookings_notify_status_change
  after update of status on public.rental_bookings
  for each row execute function public.notify_rental_status_changed();
