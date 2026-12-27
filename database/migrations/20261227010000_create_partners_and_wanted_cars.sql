-- Partner links and wanted cars.
--
--   partners      companies the site links to: licensed car rental companies, and marketplaces with
--                 more cars for sale. Booking and paying happens on the partner's own website.
--   wanted_cars   a car a member wants to buy; they are told as soon as a match is posted
--
-- Members no longer rent out their own cars: rental_cars and rental_bookings keep what is in them,
-- but nothing new can be added.

-- ---------- PARTNERS ----------
create table public.partners (
  id              bigint generated always as identity primary key,
  kind            text not null check (kind in ('rentals', 'cars')),
  name            text not null check (char_length(name) between 2 and 80),
  website         text not null check (website ~ '^https://[^\s]+$' and char_length(website) <= 500),
  areas           text not null check (char_length(areas) between 2 and 100),    -- e.g. Klang Valley, Penang
  description     text not null default '' check (char_length(description) <= 300),
  licence_number  text not null default '' check (char_length(licence_number) <= 40),
  price_from      integer check (price_from between 1 and 100000),               -- rentals: whole Ringgit a day
  created_at      timestamptz not null default now(),
  constraint partners_rentals_need_a_licence check (kind <> 'rentals' or licence_number <> '')
);

comment on table public.partners is
  'Companies the site links to: licensed car rental companies and car marketplaces. Added by admins';

alter table public.partners enable row level security;

create policy "Anyone can read partners"
  on public.partners for select
  using (true);

create policy "Admins can add partners"
  on public.partners for insert
  to authenticated
  with check (public.is_admin());

create policy "Admins can update partners"
  on public.partners for update
  to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "Admins can delete partners"
  on public.partners for delete
  to authenticated
  using (public.is_admin());

-- ---------- NO NEW RENTALS BETWEEN MEMBERS ----------
drop policy "Users can list their own cars for rent" on public.rental_cars;
revoke insert on public.rental_cars, public.rental_bookings from anon, authenticated;

-- ---------- WANTED CARS ----------
create table public.wanted_cars (
  id              bigint generated always as identity primary key,
  user_id         uuid not null default auth.uid() references auth.users (id) on delete cascade,
  brand           text not null check (char_length(brand) between 1 and 40),
  model           text not null check (char_length(model) between 1 and 60 and model ~ '[A-Za-z0-9]'), -- model or chassis code
  year_from       smallint check (year_from between 1950 and 2100),
  max_price       integer check (max_price between 1 and 100000000),     -- whole Ringgit
  max_mileage_km  integer check (max_mileage_km between 1 and 2000000),
  transmission    text check (transmission in ('manual', 'automatic')),  -- empty means any
  state           text check (char_length(state) between 1 and 40),      -- empty means all of Malaysia
  created_at      timestamptz not null default now()
);

create index wanted_cars_user_id_idx on public.wanted_cars (user_id);
create index wanted_cars_brand_idx on public.wanted_cars (brand);

comment on table public.wanted_cars is
  'Cars members want to buy; notify_wanted_cars tells them when a match is posted';

alter table public.wanted_cars enable row level security;

create policy "Users can read their own wanted cars"
  on public.wanted_cars for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Users can add wanted cars for themselves"
  on public.wanted_cars for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can remove their own wanted cars"
  on public.wanted_cars for delete
  to authenticated
  using (auth.uid() = user_id);

revoke insert, update on public.wanted_cars from anon, authenticated;
grant insert (brand, model, year_from, max_price, max_mileage_km, transmission, state)
  on public.wanted_cars to authenticated;

-- At most 20 per person.
create function public.limit_wanted_cars()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select count(*) from public.wanted_cars w where w.user_id = new.user_id) >= 20 then
    raise exception 'You can have up to 20 wanted cars. Remove one to add another';
  end if;
  return new;
end;
$$;

create trigger wanted_cars_limit
  before insert on public.wanted_cars
  for each row execute function public.limit_wanted_cars();

-- ---------- WHAT COUNTS AS A MATCH ----------
-- The one place that decides if a car is what someone wants. It takes the car's details one by one,
-- so cars from a partner's list can be checked with it too.
-- Every word of the wanted model must be in the car's model, chassis code or title, whatever the
-- spaces and hyphens: "RX7" finds "RX-7", and "Civic EK9" finds a Civic Type R with chassis EK9.
-- The year is left out of the title, so "86" does not find every car from 1986.
create function public.is_wanted_car(
  wanted public.wanted_cars,
  brand text, model text, chassis text, title text,
  year integer, price integer, mileage_km integer, transmission text, state text
)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select wanted.brand = brand
    and (wanted.year_from is null or year >= wanted.year_from)
    and (wanted.max_price is null or price <= wanted.max_price)
    and (wanted.max_mileage_km is null or mileage_km <= wanted.max_mileage_km)
    and (wanted.transmission is null or transmission = wanted.transmission)
    and (wanted.state is null or state = wanted.state)
    and not exists (
      select 1
      from regexp_split_to_table(lower(wanted.model), '\s+') as word
      where position(
        regexp_replace(word, '[^a-z0-9]', '', 'g')
        in regexp_replace(
          lower(model || '|' || chassis || '|' || regexp_replace(title, '\m' || year || '\M', '', 'g')),
          '[^a-z0-9|]', '', 'g')
      ) = 0
    );
$$;

-- The cars for sale now that match one wanted car. Runs as the person asking, so it only works for
-- their own wanted cars.
create function public.wanted_car_matches(wanted_car_id bigint)
returns setof public.car_listings
language sql
stable
set search_path = ''
as $$
  select c.*
  from public.wanted_cars w
  join public.car_listings c on public.is_wanted_car(
    w, c.brand, c.model, c.chassis, c.title, c.year, c.price, c.mileage_km, c.transmission, c.state)
  where w.id = wanted_car_id
    and c.status = 'active'
    and c.expires_at > now()
    and c.user_id is distinct from w.user_id
  order by c.created_at desc;
$$;

-- ---------- THE MESSAGE ----------
alter table public.notifications drop constraint notifications_kind_check;
alter table public.notifications add constraint notifications_kind_check check (kind in (
  'welcome', 'booking_new', 'booking_update', 'booking_customer', 'review_new',
  'meet_going', 'item_saved', 'application_new', 'application_decided', 'listing_reported',
  'rental_request', 'rental_update', 'rental_cancelled',
  'service_request', 'service_update', 'service_cancelled',
  'purchase_request', 'purchase_update', 'part_alert', 'meet_changed',
  'quote_request', 'quote_new', 'wanted_car'));

-- When a car is posted, or changed so that it matches now (e.g. the price dropped into someone's
-- budget). One message per person, even if two of their wanted cars match.
create function public.notify_wanted_cars()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.notify(
    match.user_id,
    'wanted_car',
    'Match for ' || match.brand || ' ' || match.model || ': ' || new.title,
    'RM ' || to_char(new.price, 'FM999,999,999') || ' · ' || new.year || ' · '
      || to_char(new.mileage_km, 'FM9,999,990') || ' km · ' || new.state,
    '/cars/' || new.id)
  from (
    select distinct on (w.user_id) w.user_id, w.brand, w.model
    from public.wanted_cars w
    where w.user_id is distinct from new.user_id
      and public.is_wanted_car(
        w, new.brand, new.model, new.chassis, new.title,
        new.year, new.price, new.mileage_km, new.transmission, new.state)
      and (tg_op = 'INSERT' or not public.is_wanted_car(
        w, old.brand, old.model, old.chassis, old.title,
        old.year, old.price, old.mileage_km, old.transmission, old.state))
    order by w.user_id, w.id
  ) as match;
  return new;
end;
$$;

create trigger car_listings_notify_wanted
  after insert or update on public.car_listings
  for each row when (new.status = 'active' and new.expires_at > now())
  execute function public.notify_wanted_cars();
