-- Lets logged-in users sell parts, the same way they sell cars:
-- post a part with photos, show a phone number for WhatsApp, edit it, mark it sold or delete it.
--
-- Names: a car for sale is a "car listing" (car_listings), so a part for sale is now a
-- "part listing" (part_listings). Reports are only for car listings, so listing_reports becomes
-- car_listing_reports. The sample parts already in the table have no seller (user_id is empty):
-- they stay visible, but have no contact details.

-- ---------- 1) CLEARER NAMES ----------
alter table public.parts rename to part_listings;
alter index public.parts_pkey rename to part_listings_pkey;

alter table public.listing_reports rename to car_listing_reports;
alter table public.car_listing_reports rename column listing_id to car_listing_id;
alter index public.listing_reports_pkey rename to car_listing_reports_pkey;

-- ---------- 2) NEW COLUMNS ON PART LISTINGS ----------
alter table public.part_listings
  add column user_id        uuid default auth.uid() references auth.users (id) on delete cascade, -- the seller
  add column seller_name    text not null default '' check (char_length(seller_name) <= 60),
  add column contact_phone  text not null default '' check (char_length(contact_phone) <= 20),
  -- what kind of part it is (the labels are in src/constants/parts.js)
  add column category       text not null default 'half_cut'
    check (category in ('half_cut', 'engine', 'gearbox', 'suspension', 'body', 'interior', 'wheels', 'electrical', 'other')),
  add column description    text not null default '' check (char_length(description) <= 3000),
  -- File names of the photos in the "part-photos" storage bucket. Maximum 8.
  add column photo_paths    text[] not null default '{}' check (cardinality(photo_paths) <= 8),
  add column status         text not null default 'active' check (status in ('active', 'sold')),
  add column updated_at     timestamptz not null default now();

-- A part posted by a real seller must have a name and a phone number.
alter table public.part_listings
  add constraint part_listings_seller_details_check check (
    user_id is null
    or (char_length(seller_name) between 1 and 60 and char_length(contact_phone) between 7 and 20)
  );

-- A short title and a sensible price (this replaces the old "price >= 0" rule).
alter table public.part_listings drop constraint if exists parts_price_check;
alter table public.part_listings
  add constraint part_listings_title_check check (char_length(title) between 3 and 100),
  add constraint part_listings_price_check check (price between 1 and 100000000);

create index part_listings_user_id_idx on public.part_listings (user_id);

create trigger part_listings_set_updated_at
  before update on public.part_listings
  for each row execute function public.set_updated_at();

-- ---------- 3) ACCESS RULES ----------
-- READ: everyone sees parts for sale. Sellers also see their own sold parts.
drop policy "Anyone can read parts" on public.part_listings;

create policy "Anyone can read part listings for sale, sellers can read their own"
  on public.part_listings for select
  using (status = 'active' or auth.uid() = user_id);

-- CREATE: a logged-in user can post a part as themselves.
create policy "Users can post their own part listings"
  on public.part_listings for insert
  to authenticated
  with check (auth.uid() = user_id and status = 'active');

-- CHANGE and DELETE: only the seller.
create policy "Sellers can update their own part listings"
  on public.part_listings for update
  to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Sellers can delete their own part listings"
  on public.part_listings for delete
  to authenticated
  using (auth.uid() = user_id);

-- Only these columns can be changed later. The seller and the photos are locked.
revoke update on public.part_listings from anon, authenticated;
grant update (
  seller_name, contact_phone, title, category, brand, chassis, engine, grade, state, price,
  includes, description, status
) on public.part_listings to authenticated;

-- ---------- 4) PHOTO STORAGE ----------
-- Works like "car-photos": anyone can view, only the owner can upload or delete in their own folder.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('part-photos', 'part-photos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "Anyone can view part photos"
  on storage.objects for select
  using (bucket_id = 'part-photos');

create policy "Users can upload part photos to their own folder"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'part-photos' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "Users can delete part photos in their own folder"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'part-photos' and (storage.foldername(name))[1] = auth.uid()::text);
