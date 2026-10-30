-- Adds cars for sale: listings, photo storage, and scam/problem reports.

-- ---------- CAR LISTINGS ----------
create table public.car_listings (
  id             bigint generated always as identity primary key,
  user_id        uuid not null default auth.uid() references auth.users (id) on delete cascade, -- the seller

  -- Set automatically from the seller's account type (see the trigger below). The website cannot set it.
  seller_type    text not null default 'individual' check (seller_type in ('individual', 'dealer')),
  seller_name    text not null check (char_length(seller_name) between 1 and 60),
  contact_phone  text not null check (char_length(contact_phone) between 7 and 20),

  title          text not null check (char_length(title) between 3 and 100),
  brand          text not null check (char_length(brand) between 1 and 40),
  model          text not null check (char_length(model) between 1 and 60),
  chassis        text not null default '' check (char_length(chassis) <= 20),   -- e.g. FD3S
  year           smallint not null check (year between 1950 and 2100),
  mileage_km     integer  not null check (mileage_km between 0 and 2000000),
  price          integer  not null check (price between 1 and 100000000),       -- whole Ringgit
  transmission   text not null check (transmission in ('manual', 'automatic')),
  location_state text not null check (char_length(location_state) between 1 and 40),
  description    text not null default '' check (char_length(description) <= 3000),

  -- File names of the photos in the "car-photos" storage bucket. Maximum 8.
  photo_paths    text[] not null default '{}' check (cardinality(photo_paths) <= 8),

  status         text not null default 'active' check (status in ('active', 'sold')),
  expires_at     timestamptz not null default now() + interval '60 days',
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create index car_listings_user_id_idx on public.car_listings (user_id);
create index car_listings_created_at_idx on public.car_listings (created_at desc);

alter table public.car_listings enable row level security;

-- READ: everyone can see active, not-expired listings. Sellers also see all of their own.
create policy "Anyone can read live listings, sellers can read their own"
  on public.car_listings for select
  using (auth.uid() = user_id or (status = 'active' and expires_at > now()));

-- CREATE: a logged-in user can post a listing as themselves.
create policy "Users can post their own listings"
  on public.car_listings for insert
  to authenticated
  with check (auth.uid() = user_id and status = 'active');

-- CHANGE and DELETE: only the seller.
create policy "Sellers can update their own listings"
  on public.car_listings for update
  to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Sellers can delete their own listings"
  on public.car_listings for delete
  to authenticated
  using (auth.uid() = user_id);

-- Only these columns can be changed later. The seller, seller type and photos are locked.
revoke update on public.car_listings from anon, authenticated;
grant update (
  seller_name, contact_phone, title, brand, model, chassis, year, mileage_km, price,
  transmission, location_state, description, status, expires_at
) on public.car_listings to authenticated;

-- Runs on every insert/update to apply rules the website must not be able to bypass.
create function public.set_listing_defaults()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    -- Only accounts we have marked as "dealer" get the dealer label.
    new.seller_type := case
      when exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'dealer')
        then 'dealer'
      else 'individual'
    end;
    new.expires_at := now() + interval '60 days';
  else
    new.updated_at := now();
    -- "Renew" always means exactly 60 more days from now, whatever the website sends.
    if new.expires_at is distinct from old.expires_at then
      new.expires_at := now() + interval '60 days';
    end if;
  end if;
  return new;
end;
$$;

create trigger car_listings_set_defaults
  before insert or update on public.car_listings
  for each row execute function public.set_listing_defaults();

-- ---------- REPORTS ----------
-- Visitors can report a listing. Only we can read reports (in the Supabase dashboard).
create table public.listing_reports (
  id           bigint generated always as identity primary key,
  listing_id   bigint not null references public.car_listings (id) on delete cascade,
  reporter_id  uuid   not null default auth.uid() references auth.users (id) on delete cascade,
  reason       text   not null check (reason in ('scam', 'fake_listing', 'already_sold', 'wrong_information', 'other')),
  details      text   not null default '' check (char_length(details) <= 500),
  created_at   timestamptz not null default now(),
  unique (listing_id, reporter_id) -- one report per person per listing
);

alter table public.listing_reports enable row level security;

create policy "Users can report listings as themselves"
  on public.listing_reports for insert
  to authenticated
  with check (auth.uid() = reporter_id);
-- No read, change or delete rules: reports are private.

-- ---------- PHOTO STORAGE ----------
-- A public bucket: anyone can view photos, but only the owner can upload or delete in their own folder.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('car-photos', 'car-photos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "Anyone can view car photos"
  on storage.objects for select
  using (bucket_id = 'car-photos');

create policy "Users can upload photos to their own folder"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'car-photos' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "Users can delete photos in their own folder"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'car-photos' and (storage.foldername(name))[1] = auth.uid()::text);
