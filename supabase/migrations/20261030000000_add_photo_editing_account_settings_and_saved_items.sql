-- Three upgrades for the people using the site:
--   1) Sellers can change the photos of their car and part listings after posting.
--   2) Account settings: a phone number to fill in forms with, and deleting your own account.
--   3) Saved items: a heart on cars, parts and meets, collected on a "Saved" page.


-- ---------- 1) PHOTO EDITING ----------
-- The update rules already let only the seller change their own listing; this unlocks the photos.
grant update (photo_paths) on public.car_listings to authenticated;
grant update (photo_paths) on public.part_listings to authenticated;


-- ---------- 2) ACCOUNT SETTINGS ----------
-- The phone number fills in the contact field of new listings and bookings (it can still be
-- changed there). Like the rest of a profile, only its owner can read it.
alter table public.profiles
  add column phone text not null default '' check (char_length(phone) <= 20);

grant update (display_name, phone) on public.profiles to authenticated;

-- Deletes the logged-in person's account. Everything they made (garage, bookings, reviews,
-- listings, meets, saved items) is removed with it, because those tables say "on delete cascade".
-- Their listing photos are removed by the site before this runs.
create function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'You need to be logged in to delete your account';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;

revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;


-- ---------- 3) SAVED ITEMS ----------
-- Each row is one thing a person saved: a car listing, a part listing or a car meet
-- (exactly one of the three). When that thing is deleted, the saved row goes with it.
create table public.saved_items (
  id               bigint generated always as identity primary key,
  user_id          uuid   not null default auth.uid() references auth.users (id) on delete cascade,
  car_listing_id   bigint references public.car_listings (id) on delete cascade,
  part_listing_id  bigint references public.part_listings (id) on delete cascade,
  car_meet_id      bigint references public.car_meets (id) on delete cascade,
  created_at       timestamptz not null default now(),
  check (num_nonnulls(car_listing_id, part_listing_id, car_meet_id) = 1)
);

-- Saving the same thing twice is not possible.
create unique index saved_items_car_listing_idx
  on public.saved_items (user_id, car_listing_id) where car_listing_id is not null;
create unique index saved_items_part_listing_idx
  on public.saved_items (user_id, part_listing_id) where part_listing_id is not null;
create unique index saved_items_car_meet_idx
  on public.saved_items (user_id, car_meet_id) where car_meet_id is not null;

alter table public.saved_items enable row level security;

create policy "Users can read their own saved items"
  on public.saved_items for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Users can save items for themselves"
  on public.saved_items for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can unsave their own items"
  on public.saved_items for delete
  to authenticated
  using (auth.uid() = user_id);
