-- Verified reviews for every feature (car meets excepted), and who listed each thing.
--
-- Until now only workshops could be reviewed. The same "reviews" table now holds four kinds,
-- each written only after the member really used the service:
--
--   kind       written after                                  rates                source column
--   workshop   a workshop booking is marked Completed         the workshop         booking_id
--   rental     an accepted rental has ended (return time)     the rental car       rental_booking_id
--   service    a car service appointment is marked Completed  the service vendor   service_appointment_id
--   purchase   the seller confirms the member bought from     the seller           listing_purchase_id
--              them (a part or a car for sale)
--
-- Buying a part or a car happens outside the website (WhatsApp, cash), so a new table,
-- listing_purchases, records it: the buyer says "I bought this", the seller confirms. Confirming
-- marks the listing as sold, and the buyer can then rate the seller.
--
-- reviews.reviewee_id is the person being rated (workshop manager, car owner, vendor manager or
-- seller), so every rating can be traced back to who earned it.

-- ---------- PURCHASES (parts and cars for sale) ----------
create table public.listing_purchases (
  id               bigint generated always as identity primary key,
  part_listing_id  bigint references public.part_listings (id) on delete set null,
  car_listing_id   bigint references public.car_listings (id) on delete set null,
  listing_title    text not null default '',  -- filled in by the trigger; kept if the listing is removed
  seller_id        uuid not null references auth.users (id) on delete cascade, -- filled in by the trigger
  seller_name      text not null default '',  -- filled in by the trigger
  buyer_id         uuid not null default auth.uid() references auth.users (id) on delete cascade,
  buyer_name       text not null default '',  -- filled in by the trigger
  status           text not null default 'pending' check (status in ('pending', 'confirmed', 'declined')),
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  check (num_nonnulls(part_listing_id, car_listing_id) <= 1)
);

-- One request per buyer per listing.
create unique index listing_purchases_part_buyer_idx
  on public.listing_purchases (part_listing_id, buyer_id) where part_listing_id is not null;
create unique index listing_purchases_car_buyer_idx
  on public.listing_purchases (car_listing_id, buyer_id) where car_listing_id is not null;
create index listing_purchases_seller_id_idx on public.listing_purchases (seller_id);
create index listing_purchases_buyer_id_idx on public.listing_purchases (buyer_id);

create trigger listing_purchases_set_updated_at
  before update on public.listing_purchases
  for each row execute function public.set_updated_at();

comment on table public.listing_purchases is
  'A member says they bought a part or car; the seller confirms (the listing becomes sold) or declines. Confirmed buyers can rate the seller';
comment on column public.listing_purchases.listing_title is 'The listing''s title when the request was made, kept if the listing is removed';

alter table public.listing_purchases enable row level security;

create policy "Buyers and sellers can read their purchases"
  on public.listing_purchases for select
  to authenticated
  using (auth.uid() = buyer_id or auth.uid() = seller_id);

create policy "Members can say they bought a listing"
  on public.listing_purchases for insert
  to authenticated
  with check (auth.uid() = buyer_id);

create policy "Sellers can answer purchase requests"
  on public.listing_purchases for update
  to authenticated
  using (auth.uid() = seller_id) with check (auth.uid() = seller_id);

create policy "Buyers can withdraw a waiting purchase request"
  on public.listing_purchases for delete
  to authenticated
  using (auth.uid() = buyer_id and status = 'pending');

-- The website only chooses the listing; the seller only answers.
revoke insert, update on public.listing_purchases from anon, authenticated;
grant insert (part_listing_id, car_listing_id) on public.listing_purchases to authenticated;
grant update (status) on public.listing_purchases to authenticated;

-- Fills in the seller, names and title, and refuses requests that make no sense.
create function public.set_listing_purchase_details()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  listing record;
begin
  if new.part_listing_id is not null then
    select l.user_id, l.seller_name, l.title, l.status into listing
      from public.part_listings l where l.id = new.part_listing_id;
  elsif new.car_listing_id is not null then
    select l.user_id, l.seller_name, l.title, l.status into listing
      from public.car_listings l where l.id = new.car_listing_id;
  else
    raise exception 'Choose the part or car you bought';
  end if;

  if not found or listing.user_id is null then
    raise exception 'This listing has no seller to rate';
  end if;
  if listing.user_id = auth.uid() then
    raise exception 'You cannot buy your own listing';
  end if;
  if listing.status <> 'active' then
    raise exception 'This listing is already sold';
  end if;

  new.buyer_id := auth.uid();
  new.seller_id := listing.user_id;
  new.seller_name := listing.seller_name;
  new.listing_title := listing.title;
  new.buyer_name := coalesce(
    nullif((select p.display_name from public.profiles p where p.id = auth.uid()), ''),
    'A JDM Cornerz member');
  new.status := 'pending';
  return new;
end;
$$;

create trigger listing_purchases_set_details
  before insert on public.listing_purchases
  for each row execute function public.set_listing_purchase_details();

-- The seller may only confirm or decline a waiting request.
create function public.enforce_listing_purchase_update()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if old.status <> 'pending' or new.status not in ('confirmed', 'declined') then
    raise exception 'This purchase has already been answered';
  end if;
  return new;
end;
$$;

create trigger listing_purchases_enforce_update
  before update on public.listing_purchases
  for each row execute function public.enforce_listing_purchase_update();

-- Confirming a sale marks the listing as sold and turns down the other waiting requests for it.
create function public.complete_listing_purchase()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.status = 'confirmed' and old.status = 'pending' then
    update public.part_listings set status = 'sold' where id = new.part_listing_id;
    update public.car_listings set status = 'sold' where id = new.car_listing_id;
    update public.listing_purchases
       set status = 'declined'
     where id <> new.id
       and status = 'pending'
       and (part_listing_id = new.part_listing_id or car_listing_id = new.car_listing_id);
  end if;
  return null;
end;
$$;

create trigger listing_purchases_complete
  after update of status on public.listing_purchases
  for each row execute function public.complete_listing_purchase();

-- Buyers can still open the listing they asked about after it is sold (to rate the seller there).
drop policy "Anyone can read part listings for sale, sellers can read their own" on public.part_listings;
create policy "Anyone can read part listings for sale, sellers and buyers can read their own"
  on public.part_listings for select
  using (
    status = 'active'
    or auth.uid() = user_id
    or exists (
      select 1 from public.listing_purchases p
      where p.part_listing_id = part_listings.id and p.buyer_id = auth.uid()
    )
  );

drop policy "Anyone can read live listings, sellers can read their own" on public.car_listings;
create policy "Anyone can read live listings, sellers and buyers can read their own"
  on public.car_listings for select
  using (
    auth.uid() = user_id
    or (status = 'active' and expires_at > now())
    or exists (
      select 1 from public.listing_purchases p
      where p.car_listing_id = car_listings.id and p.buyer_id = auth.uid()
    )
  );

-- ---------- REVIEWS: FOUR KINDS ----------
alter table public.reviews
  alter column booking_id drop not null,
  alter column workshop_id drop not null,
  add column kind                    text not null default 'workshop'
                                     check (kind in ('workshop', 'rental', 'service', 'purchase')),
  add column rental_booking_id       bigint unique references public.rental_bookings (id) on delete cascade,
  add column rental_car_id           bigint references public.rental_cars (id) on delete cascade,
  add column service_appointment_id  bigint unique references public.service_appointments (id) on delete cascade,
  add column service_vendor_id       bigint references public.service_vendors (id) on delete cascade,
  add column listing_purchase_id     bigint unique references public.listing_purchases (id) on delete cascade,
  add column reviewee_id             uuid references auth.users (id) on delete cascade;

-- The workshop reviews written so far rate the workshop's manager.
update public.reviews r
   set reviewee_id = w.manager_id
  from public.workshops w
 where w.id = r.workshop_id;

-- Each review comes from exactly one use of a service, and names what it rates.
alter table public.reviews add constraint reviews_one_source_check check (
  num_nonnulls(booking_id, rental_booking_id, service_appointment_id, listing_purchase_id) = 1
  and case kind
    when 'workshop' then booking_id is not null and workshop_id is not null
    when 'rental'   then rental_booking_id is not null and rental_car_id is not null
    when 'service'  then service_appointment_id is not null and service_vendor_id is not null
    when 'purchase' then listing_purchase_id is not null and reviewee_id is not null
  end);

create index reviews_rental_car_id_idx on public.reviews (rental_car_id);
create index reviews_service_vendor_id_idx on public.reviews (service_vendor_id);
create index reviews_reviewee_id_kind_idx on public.reviews (reviewee_id, kind);

comment on table public.reviews is
  'Verified reviews: one per completed workshop booking, ended rental, completed service appointment or confirmed purchase, written by that customer.';
comment on column public.reviews.kind is 'workshop, rental, service or purchase: what was used, see the reviews migration for all kinds';
comment on column public.reviews.reviewee_id is 'The person rated: workshop manager, car owner, vendor manager or seller';

-- The "verified" check for every kind. The website only sends one source id, the stars and the
-- comment; everything else is looked up here, so it cannot be faked.
create or replace function public.set_review_details()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  source record;
begin
  if num_nonnulls(new.booking_id, new.rental_booking_id, new.service_appointment_id,
                  new.listing_purchase_id) <> 1 then
    raise exception 'Choose one booking, rental, appointment or purchase to review';
  end if;

  new.user_id := auth.uid();
  new.workshop_id := null;
  new.rental_car_id := null;
  new.service_vendor_id := null;

  if new.booking_id is not null then
    select b.workshop_id, b.customer_name as reviewer_name, w.manager_id as reviewee_id
      into source
      from public.bookings b
      join public.workshops w on w.id = b.workshop_id
     where b.id = new.booking_id and b.user_id = auth.uid() and b.status = 'completed';
    if not found then
      raise exception 'You can only review a workshop after a completed booking';
    end if;
    new.kind := 'workshop';
    new.workshop_id := source.workshop_id;

  elsif new.rental_booking_id is not null then
    select b.rental_car_id, b.renter_name as reviewer_name, c.user_id as reviewee_id
      into source
      from public.rental_bookings b
      join public.rental_cars c on c.id = b.rental_car_id
     where b.id = new.rental_booking_id and b.user_id = auth.uid()
       and b.status = 'accepted' and b.return_at <= now();
    if not found then
      raise exception 'You can rate a rental car once your trip has ended';
    end if;
    new.kind := 'rental';
    new.rental_car_id := source.rental_car_id;

  elsif new.service_appointment_id is not null then
    select a.service_vendor_id, a.customer_name as reviewer_name, v.manager_id as reviewee_id
      into source
      from public.service_appointments a
      join public.service_vendors v on v.id = a.service_vendor_id
     where a.id = new.service_appointment_id and a.user_id = auth.uid() and a.status = 'completed';
    if not found then
      raise exception 'You can only review a service after a completed appointment';
    end if;
    new.kind := 'service';
    new.service_vendor_id := source.service_vendor_id;

  else
    select p.buyer_name as reviewer_name, p.seller_id as reviewee_id
      into source
      from public.listing_purchases p
     where p.id = new.listing_purchase_id and p.buyer_id = auth.uid() and p.status = 'confirmed';
    if not found then
      raise exception 'You can rate a seller once they confirm your purchase';
    end if;
    new.kind := 'purchase';
  end if;

  if source.reviewee_id = auth.uid() then
    raise exception 'You cannot review yourself';
  end if;
  new.reviewee_id := source.reviewee_id;
  new.reviewer_name := source.reviewer_name;
  return new;
end;
$$;

-- ---------- AVERAGE RATINGS ----------
-- Rental cars and service vendors now keep an average rating, like workshops.
alter table public.rental_cars
  add column rating        numeric(2, 1) check (rating between 0 and 5),
  add column review_count  integer not null default 0;
alter table public.service_vendors
  add column rating        numeric(2, 1) check (rating between 0 and 5),
  add column review_count  integer not null default 0;

comment on column public.rental_cars.rating is 'Average of its reviews, kept up to date by the refresh_review_ratings trigger';
comment on column public.service_vendors.rating is 'Average of its reviews, kept up to date by the refresh_review_ratings trigger';

-- Owners list cars for rent themselves, so they may only fill in their own columns, not the rating.
revoke insert on public.rental_cars from anon, authenticated;
grant insert (
  user_id, owner_name, contact_phone, title, brand, model, chassis, year, transmission, seats, state,
  pickup_area, daily_rate, deposit, min_days, daily_km_limit, description, photo_paths, is_available
) on public.rental_cars to authenticated;

-- One trigger keeps every average up to date (this replaces refresh_workshop_rating).
drop trigger reviews_refresh_rating on public.reviews;
drop function public.refresh_workshop_rating();

create function public.refresh_review_ratings()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  changed public.reviews;
begin
  if tg_op = 'DELETE' then
    changed := old;
  else
    changed := new;
  end if;

  if changed.workshop_id is not null then
    update public.workshops
       set rating = (select round(avg(r.rating), 1) from public.reviews r where r.workshop_id = changed.workshop_id),
           review_count = (select count(*) from public.reviews r where r.workshop_id = changed.workshop_id)
     where id = changed.workshop_id;
  elsif changed.rental_car_id is not null then
    update public.rental_cars
       set rating = (select round(avg(r.rating), 1) from public.reviews r where r.rental_car_id = changed.rental_car_id),
           review_count = (select count(*) from public.reviews r where r.rental_car_id = changed.rental_car_id)
     where id = changed.rental_car_id;
  elsif changed.service_vendor_id is not null then
    update public.service_vendors
       set rating = (select round(avg(r.rating), 1) from public.reviews r where r.service_vendor_id = changed.service_vendor_id),
           review_count = (select count(*) from public.reviews r where r.service_vendor_id = changed.service_vendor_id)
     where id = changed.service_vendor_id;
  end if;
  return null;
end;
$$;

create trigger reviews_refresh_ratings
  after insert or update or delete on public.reviews
  for each row execute function public.refresh_review_ratings();

-- ---------- WHO LISTED IT ----------
-- The public card of the members who list something on the site: their name, account type,
-- when they joined and their rating as a seller. Profiles are otherwise private, so this only
-- answers for people who manage a workshop or vendor, or list a rental car, part or car.
create function public.member_profiles(member_ids uuid[])
returns table (
  id                   uuid,
  display_name         text,
  role                 text,
  member_since         timestamptz,
  seller_rating        numeric,
  seller_review_count  bigint
)
language sql
stable
security definer
set search_path = ''
as $$
  select p.id, p.display_name, p.role, p.created_at,
         (select round(avg(r.rating), 1) from public.reviews r where r.reviewee_id = p.id and r.kind = 'purchase'),
         (select count(*) from public.reviews r where r.reviewee_id = p.id and r.kind = 'purchase')
  from public.profiles p
  where p.id = any (member_ids)
    and (
      exists (select 1 from public.workshops w where w.manager_id = p.id)
      or exists (select 1 from public.service_vendors v where v.manager_id = p.id)
      or exists (select 1 from public.rental_cars c where c.user_id = p.id)
      or exists (select 1 from public.part_listings l where l.user_id = p.id)
      or exists (select 1 from public.car_listings l where l.user_id = p.id)
    );
$$;

grant execute on function public.member_profiles(uuid[]) to anon, authenticated;

-- ---------- NOTIFICATIONS ----------
--   purchase_request  the seller  a member says they bought the seller's part or car
--   purchase_update   the buyer   the seller confirms or declines
--   review_new        now goes to whoever is rated, for every kind of review
alter table public.notifications drop constraint notifications_kind_check;
alter table public.notifications add constraint notifications_kind_check check (kind in (
  'welcome', 'booking_new', 'booking_update', 'booking_customer', 'review_new',
  'meet_going', 'item_saved', 'application_new', 'application_decided', 'listing_reported',
  'rental_request', 'rental_update', 'rental_cancelled',
  'service_request', 'service_update', 'service_cancelled',
  'purchase_request', 'purchase_update'));

-- The page of the part or car a purchase is about.
create function public.listing_purchase_link(purchase public.listing_purchases)
returns text
language sql
immutable
set search_path = ''
as $$
  select coalesce('/parts/' || purchase.part_listing_id, '/cars/' || purchase.car_listing_id, '');
$$;

create function public.notify_listing_purchase_requested()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.notify(
    new.seller_id,
    'purchase_request',
    new.buyer_name || ' says they bought your ' || new.listing_title,
    'Confirm the sale so they can rate you. Confirming marks the listing as sold.',
    public.listing_purchase_link(new));
  return new;
end;
$$;

create trigger listing_purchases_notify_seller
  after insert on public.listing_purchases
  for each row execute function public.notify_listing_purchase_requested();

create function public.notify_listing_purchase_answered()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.status = old.status then
    return new;
  end if;
  perform public.notify(
    new.buyer_id,
    'purchase_update',
    case new.status
      when 'confirmed' then new.seller_name || ' confirmed you bought ' || new.listing_title
      else new.seller_name || ' did not confirm the sale of ' || new.listing_title
    end,
    case new.status
      when 'confirmed' then 'Rate the seller to help other members buy with confidence.'
      else 'If you did buy it, message the seller and ask them to check.'
    end,
    public.listing_purchase_link(new));
  return new;
end;
$$;

create trigger listing_purchases_notify_buyer
  after update of status on public.listing_purchases
  for each row execute function public.notify_listing_purchase_answered();

-- A new review tells the person rated, and opens the page it appears on.
create or replace function public.notify_review_created()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.notify(
    new.reviewee_id,
    'review_new',
    'New ' || new.rating || '-star review from ' || new.reviewer_name,
    coalesce(nullif(new.comment, ''), 'No comment, just stars.'),
    case new.kind
      when 'workshop' then '/workshops/' || new.workshop_id
      when 'rental'   then '/rentals/' || new.rental_car_id
      when 'service'  then '/services/' || new.service_vendor_id
      else (select public.listing_purchase_link(p) from public.listing_purchases p
            where p.id = new.listing_purchase_id)
    end);
  return new;
end;
$$;

alter trigger reviews_notify_workshop on public.reviews rename to reviews_notify_reviewee;
