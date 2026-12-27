-- Car Passport: a car's history that its workshops confirm, that the owner can share, and that moves
-- to the next owner.
--
-- passport_entries  work a workshop confirmed when it finished a booking (the owner's own records
--                   stay in garage_service_records)
-- car_passports     one per garage car: its plate and chassis number, what the owner shares, the
--                   share link and the listing it is attached to
--
-- A passport is only ever read by others through car_passport(), which leaves out the plate, the
-- chassis number, the owner's name and the photos unless the owner shares them, and never gives out
-- costs.

-- ---------- 1) TABLES ----------
create table public.passport_entries (
  id             bigint generated always as identity primary key,
  user_id        uuid not null references auth.users (id) on delete cascade,       -- the car's owner now
  garage_car_id  bigint references public.garage_cars (id) on delete cascade,      -- empty until the owner picks the car
  booking_id     bigint unique references public.bookings (id) on delete set null,
  workshop_id    bigint references public.workshops (id) on delete set null,
  workshop_name  text not null,                                                    -- kept if the workshop leaves the site
  car_name       text not null,                                                    -- as written in the booking
  service_date   date not null,
  work_done      text not null check (char_length(work_done) between 2 and 500),
  mileage_km     integer check (mileage_km between 0 and 2000000),
  photo_paths    text[] not null default '{}' check (cardinality(photo_paths) <= 8),
  created_at     timestamptz not null default now()
);

create index passport_entries_user_id_idx on public.passport_entries (user_id);
create index passport_entries_garage_car_id_idx on public.passport_entries (garage_car_id);
create index passport_entries_workshop_id_idx on public.passport_entries (workshop_id);

comment on table public.passport_entries is
  'Work confirmed by a workshop. Written only by complete_booking; the owner picks the car or removes the entry, but cannot change it.';
comment on column public.passport_entries.photo_paths is 'Photos in the "passport-photos" bucket';

create table public.car_passports (
  garage_car_id    bigint primary key references public.garage_cars (id) on delete cascade,
  plate_number     text not null default '' check (char_length(plate_number) <= 15),
  chassis_number   text not null default '' check (char_length(chassis_number) <= 30),
  show_plate       boolean not null default false,
  show_chassis     boolean not null default false,
  show_owner_name  boolean not null default false,
  show_photos      boolean not null default false, -- a workshop's photo can show the plate
  share_code       uuid unique,
  car_listing_id   bigint unique references public.car_listings (id) on delete set null
);

comment on table public.car_passports is
  'What the owner of a garage car shares in its Car Passport. Others only see it through car_passport().';
comment on column public.car_passports.share_code is 'In the share link; empty while sharing by link is off';
comment on column public.car_passports.car_listing_id is 'The car listing that shows this passport';


-- ---------- 2) WHO CAN DO WHAT ----------
alter table public.passport_entries enable row level security;

create policy "Owners can read their own passport entries"
  on public.passport_entries for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Owners can add a waiting entry to one of their cars"
  on public.passport_entries for update
  to authenticated
  using (auth.uid() = user_id and garage_car_id is null)
  with check (
    auth.uid() = user_id
    and exists (select 1 from public.garage_cars c where c.id = garage_car_id and c.user_id = auth.uid())
  );

create policy "Owners can remove their own passport entries"
  on public.passport_entries for delete
  to authenticated
  using (auth.uid() = user_id);

revoke all on public.passport_entries from anon, authenticated;
grant select, delete on public.passport_entries to authenticated;
grant update (garage_car_id) on public.passport_entries to authenticated;

alter table public.car_passports enable row level security;

create policy "Owners can manage the passports of their own cars"
  on public.car_passports for all
  to authenticated
  using (exists (select 1 from public.garage_cars c where c.id = garage_car_id and c.user_id = auth.uid()))
  with check (
    exists (select 1 from public.garage_cars c where c.id = garage_car_id and c.user_id = auth.uid())
    and (
      car_listing_id is null
      or exists (select 1 from public.car_listings l where l.id = car_listing_id and l.user_id = auth.uid())
    )
  );

revoke all on public.car_passports from anon, authenticated;
grant select, insert, update on public.car_passports to authenticated;


-- ---------- 3) PHOTO STORAGE ----------
-- Uploaded by the workshop into its manager's folder, but they belong to the passport: once an entry
-- shows a photo only the car's owner can remove it, also when the workshop leaves the site.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('passport-photos', 'passport-photos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create function public.is_passport_photo(path text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.passport_entries e where path = any (e.photo_paths));
$$;

revoke execute on function public.is_passport_photo(text) from public, anon;
grant execute on function public.is_passport_photo(text) to authenticated;

create policy "Users can upload passport photos to their own folder"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'passport-photos' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "Uploaders and car owners can list passport photo files"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'passport-photos'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or exists (select 1 from public.passport_entries e where e.user_id = auth.uid() and name = any (e.photo_paths))
    )
  );

create policy "Car owners can delete passport photos, uploaders unused ones"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'passport-photos'
    and (
      ((storage.foldername(name))[1] = auth.uid()::text and not public.is_passport_photo(name))
      or exists (select 1 from public.passport_entries e where e.user_id = auth.uid() and name = any (e.photo_paths))
    )
  );


-- ---------- 4) FINISHING A BOOKING ----------
--   passport_entry     the customer    a workshop finishes their booking and confirms the work
--   passport_received  the buyer       the seller hands over the passport of the car they bought
alter table public.notifications drop constraint notifications_kind_check;
alter table public.notifications add constraint notifications_kind_check check (kind in (
  'welcome', 'booking_new', 'booking_update', 'booking_customer', 'review_new',
  'meet_going', 'item_saved', 'application_new', 'application_decided', 'listing_reported',
  'rental_request', 'rental_update', 'rental_cancelled',
  'service_request', 'service_update', 'service_cancelled',
  'purchase_request', 'purchase_update', 'part_alert', 'meet_changed',
  'quote_request', 'quote_new', 'wanted_car', 'passport_entry', 'passport_received'));

-- Marks the booking as completed and writes down the work. The entry goes to the customer's garage
-- car with the name used in the booking; if there is none (or more than one), the customer picks it.
create function public.complete_booking(booking_id bigint, work_done text, mileage_km integer, photo_paths text[])
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  booking public.bookings;
  workshop public.workshops;
  car_id bigint;
begin
  select * into booking from public.bookings b where b.id = complete_booking.booking_id for update;
  select * into workshop from public.workshops w where w.id = booking.workshop_id and w.manager_id = auth.uid();
  if workshop.id is null then
    raise exception 'Only the workshop can complete this booking';
  end if;
  if booking.status <> 'confirmed' then
    raise exception 'Only a confirmed booking can be completed';
  end if;
  if exists (select 1 from unnest(photo_paths) as path where path not like auth.uid() || '/%') then
    raise exception 'You can only add photos you uploaded';
  end if;

  update public.bookings set status = 'completed' where id = booking.id;

  -- Nobody can confirm the work on their own car.
  if booking.user_id = auth.uid() then
    return;
  end if;

  select case when count(*) = 1 then min(c.id) end into car_id
  from public.garage_cars c
  where c.user_id = booking.user_id and lower(trim(c.name)) = lower(trim(booking.car_name));

  insert into public.passport_entries
    (user_id, garage_car_id, booking_id, workshop_id, workshop_name, car_name, service_date, work_done, mileage_km, photo_paths)
  values
    (booking.user_id, car_id, booking.id, workshop.id, workshop.name, booking.car_name, booking.preferred_date,
     trim(complete_booking.work_done), complete_booking.mileage_km, complete_booking.photo_paths);

  perform public.notify(
    booking.user_id,
    'passport_entry',
    workshop.name || case when car_id is null then ' confirmed the work on your ' || booking.car_name
                          else ' added to your Car Passport' end,
    case when car_id is null then 'Choose which car in your garage it belongs to.' else trim(complete_booking.work_done) end,
    case when car_id is null then '/garage' else '/garage/' || car_id || '/passport' end);
end;
$$;

revoke execute on function public.complete_booking(bigint, text, integer, text[]) from public, anon;
grant execute on function public.complete_booking(bigint, text, integer, text[]) to authenticated;


-- ---------- 5) READING A PASSPORT ----------
-- Give one of the three: the code of a share link, a car listing, or a car in your own garage.
-- The owner gets what others get, plus the photos while they are not shared. Empty when there is nothing.
create function public.car_passport(code uuid default null, listing_id bigint default null, own_car_id bigint default null)
returns json
language sql
stable
security definer
set search_path = ''
as $$
  select json_build_object(
    'ownGarageCarId', case when c.user_id = auth.uid() then c.id end,
    'carName', c.name,
    'plateNumber', case when p.show_plate then p.plate_number else '' end,
    'chassisNumber', case when p.show_chassis then p.chassis_number else '' end,
    'ownerName', case when p.show_owner_name then (select o.display_name from public.profiles o where o.id = c.user_id) else '' end,
    'entries', (
      select coalesce(json_agg(e order by e."serviceDate" desc, e."mileageKm" desc nulls last), '[]')
      from (
        select w.id as "id", true as "isConfirmed", w.service_date as "serviceDate",
               w.work_done as "description", w.mileage_km as "mileageKm", w.workshop_id as "workshopId",
               w.workshop_name as "workshopName",
               case when p.show_photos or own_car_id is not null then w.photo_paths else '{}' end as "photoPaths"
        from public.passport_entries w where w.garage_car_id = c.id
        union all
        select r.id, false, r.service_date, r.description, r.mileage_km, null, r.workshop_name, '{}'
        from public.garage_service_records r where r.garage_car_id = c.id
      ) e
    )
  )
  from public.garage_cars c
  left join public.car_passports p on p.garage_car_id = c.id
  left join public.car_listings l on l.id = p.car_listing_id
  where p.share_code = code
    or (l.id = listing_id and ((l.status = 'active' and l.expires_at > now()) or l.user_id = auth.uid()))
    or (c.id = own_car_id and c.user_id = auth.uid())
  limit 1;
$$;

revoke execute on function public.car_passport(uuid, bigint, bigint) from public;
grant execute on function public.car_passport(uuid, bigint, bigint) to anon, authenticated;


-- ---------- 6) HANDING IT OVER ----------
-- Moves the garage car, with its history, to the buyer the seller confirmed for the listing. What is
-- the seller's own business stays behind: costs, the note, renewals, and every sharing choice.
create function public.hand_over_car_passport(listing_id bigint)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  car public.garage_cars;
  buyer uuid;
begin
  select c.* into car
  from public.garage_cars c
  join public.car_passports p on p.garage_car_id = c.id
  where p.car_listing_id = listing_id and c.user_id = auth.uid()
  for update of c;
  if car.id is null then
    raise exception 'There is no Car Passport of yours on this listing';
  end if;

  select b.buyer_id into buyer
  from public.listing_purchases b
  where b.car_listing_id = listing_id and b.seller_id = auth.uid() and b.status = 'confirmed';
  if buyer is null then
    raise exception 'Confirm who bought the car first';
  end if;

  delete from public.garage_renewals where garage_car_id = car.id;
  update public.garage_service_records set user_id = buyer, cost = null where garage_car_id = car.id;
  update public.passport_entries set user_id = buyer where garage_car_id = car.id;
  update public.car_passports
     set show_plate = false, show_chassis = false, show_owner_name = false, show_photos = false,
         share_code = null, car_listing_id = null
   where garage_car_id = car.id;
  update public.garage_cars
     set user_id = buyer, note = '', road_tax_expiry = null, insurance_expiry = null, next_service_date = null
   where id = car.id;

  perform public.notify(
    buyer,
    'passport_received',
    'You received the Car Passport of your ' || car.name,
    'The car is in your garage now, with its history.',
    '/garage/' || car.id || '/passport');
end;
$$;

revoke execute on function public.hand_over_car_passport(bigint) from public, anon;
grant execute on function public.hand_over_car_passport(bigint) to authenticated;
