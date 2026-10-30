-- Tidy-up of names, so the database reads the same way as the website code.
--
-- 1) workshops.owner_id becomes manager_id. "Owner" already means a car owner (profiles.role),
--    so the account that runs a workshop is now called its manager everywhere.
-- 2) The state a part or car is in is now simply "state", like workshops.state.
-- 3) One shared trigger keeps every updated_at column current, instead of three separate ones.
--
-- Renaming a column keeps its data, its access rules (policies) and its permissions (grants).
-- Only the functions below mention the old names in their text, so they are rewritten here.

-- ---------- 1) workshops.owner_id -> manager_id ----------
alter table public.workshops rename column owner_id to manager_id;
alter index public.workshops_owner_id_idx rename to workshops_manager_id_idx;

-- ---------- 2) location columns -> state ----------
alter table public.parts rename column location to state;
alter table public.car_listings rename column location_state to state;

-- ---------- 3) one shared "updated_at" trigger ----------
create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger reviews_touch on public.reviews;
drop function public.touch_review();

create trigger bookings_set_updated_at
  before update on public.bookings
  for each row execute function public.set_updated_at();

create trigger car_listings_set_updated_at
  before update on public.car_listings
  for each row execute function public.set_updated_at();

create trigger reviews_set_updated_at
  before update on public.reviews
  for each row execute function public.set_updated_at();

-- ---------- Functions rewritten with the new names ----------

-- Same booking rules as before (see the bookings migration), now using manager_id.
-- updated_at is no longer set here: the shared trigger above does it.
create or replace function public.enforce_booking_update()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  is_customer boolean := old.user_id = auth.uid();
  is_workshop boolean := exists (
    select 1 from public.workshops w where w.id = old.workshop_id and w.manager_id = auth.uid()
  );
  same_time boolean := new.preferred_date = old.preferred_date and new.preferred_slot = old.preferred_slot;
begin
  -- Changes made by us in the Supabase dashboard have no logged-in user and are always allowed.
  if auth.uid() is null then
    return new;
  end if;

  if not is_workshop and new.workshop_note is distinct from old.workshop_note then
    raise exception 'Only the workshop can change the workshop note';
  end if;

  -- Workshop actions
  if is_workshop and same_time and old.status = 'pending'
     and new.status in ('confirmed', 'declined') and new.proposed_date is null then
    return new;
  end if;
  if is_workshop and same_time and old.status = 'pending'
     and new.status = 'rescheduled' and new.proposed_date is not null then
    return new;
  end if;
  if is_workshop and same_time and old.status = 'confirmed' and new.status = 'completed' then
    return new;
  end if;

  -- Customer actions
  if is_customer and same_time and old.status in ('pending', 'confirmed', 'rescheduled')
     and new.status = 'cancelled'
     and new.proposed_date is not distinct from old.proposed_date
     and new.proposed_slot is not distinct from old.proposed_slot then
    return new;
  end if;
  if is_customer and old.status = 'rescheduled' and new.status = 'confirmed'
     and new.preferred_date = old.proposed_date and new.preferred_slot = old.proposed_slot
     and new.proposed_date is null and new.proposed_slot is null then
    return new;
  end if;

  raise exception 'This booking change is not allowed';
end;
$$;

-- Same listing rules as before, without the updated_at line (the shared trigger does it).
create or replace function public.set_listing_defaults()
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
  elsif new.expires_at is distinct from old.expires_at then
    -- "Renew" always means exactly 60 more days from now, whatever the website sends.
    new.expires_at := now() + interval '60 days';
  end if;
  return new;
end;
$$;

-- Same review rules as before, now using manager_id.
create or replace function public.set_review_details()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  booking record;
begin
  select b.workshop_id, b.customer_name, w.manager_id
    into booking
    from public.bookings b
    join public.workshops w on w.id = b.workshop_id
   where b.id = new.booking_id
     and b.user_id = auth.uid()
     and b.status = 'completed';

  if not found then
    raise exception 'You can only review a workshop after a completed booking';
  end if;
  if booking.manager_id = auth.uid() then
    raise exception 'You cannot review your own workshop';
  end if;

  new.workshop_id := booking.workshop_id;
  new.reviewer_name := booking.customer_name;
  return new;
end;
$$;

-- Notes for readers of the older migrations:
-- - workshops.rating and review_count are no longer "temporary": since the reviews migration they
--   are recalculated automatically from real reviews.
-- - listing_reports.reporter_id is the account that sent the report (other tables call the
--   account that created a row user_id; "reporter" makes clear it is not the seller).
