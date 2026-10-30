-- Adds workshop bookings.
-- 1) Links a workshop to the login account that manages it (owner_id).
-- 2) Creates the bookings table.
-- 3) Adds strict rules about who can see and change each booking.

-- ---------- LINK A WORKSHOP TO ITS MANAGER ----------
-- Filled in by us in the dashboard for now. Empty means "nobody manages this workshop yet".
alter table public.workshops
  add column owner_id uuid references auth.users (id) on delete set null;

create index workshops_owner_id_idx on public.workshops (owner_id);

-- ---------- BOOKINGS ----------
create table public.bookings (
  id              bigint generated always as identity primary key,
  workshop_id     bigint not null references public.workshops (id) on delete cascade,
  user_id         uuid   not null default auth.uid() references auth.users (id) on delete cascade, -- the car owner

  -- Copied at booking time, so the workshop can contact the customer
  -- without being able to read the customer's private profile or garage.
  customer_name   text not null check (char_length(customer_name) between 1 and 60),
  contact_phone   text not null check (char_length(contact_phone) between 7 and 20),
  car_name        text not null check (char_length(car_name) between 1 and 100),
  problem         text not null check (char_length(problem) between 1 and 1000),

  preferred_date  date not null,
  preferred_slot  text not null check (preferred_slot in ('morning', 'afternoon', 'evening')),

  status          text not null default 'pending'
                  check (status in ('pending', 'confirmed', 'rescheduled', 'declined', 'cancelled', 'completed')),

  -- Used when the workshop suggests a different time
  proposed_date   date,
  proposed_slot   text check (proposed_slot in ('morning', 'afternoon', 'evening')),
  workshop_note   text check (char_length(workshop_note) <= 500),

  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),

  -- A proposed time needs both a date and a slot, or neither.
  check ((proposed_date is null) = (proposed_slot is null))
);

create index bookings_user_id_idx     on public.bookings (user_id);
create index bookings_workshop_id_idx on public.bookings (workshop_id);

alter table public.bookings enable row level security;

-- ---------- WHO CAN DO WHAT ----------
-- READ: the customer who made the booking, and the manager of that workshop. Nobody else.
create policy "Customer and workshop can read a booking"
  on public.bookings for select
  using (
    auth.uid() = user_id
    or exists (select 1 from public.workshops w where w.id = workshop_id and w.owner_id = auth.uid())
  );

-- CREATE: a logged-in user can create a booking for themselves, and it must start as "pending".
create policy "Users can create their own bookings"
  on public.bookings for insert
  to authenticated
  with check (
    auth.uid() = user_id
    and status = 'pending'
    and proposed_date is null
    and proposed_slot is null
    and workshop_note is null
  );

-- CHANGE: allowed for the customer or the workshop manager (details are checked by the trigger below).
create policy "Customer and workshop can update a booking"
  on public.bookings for update
  to authenticated
  using (
    auth.uid() = user_id
    or exists (select 1 from public.workshops w where w.id = workshop_id and w.owner_id = auth.uid())
  )
  with check (
    auth.uid() = user_id
    or exists (select 1 from public.workshops w where w.id = workshop_id and w.owner_id = auth.uid())
  );

-- There is no DELETE rule, so bookings can never be deleted from the website.

-- Only these columns can ever be changed. Name, phone, car, problem and workshop are locked.
revoke update on public.bookings from anon, authenticated;
grant update (status, preferred_date, preferred_slot, proposed_date, proposed_slot, workshop_note)
  on public.bookings to authenticated;

-- ---------- THE STATUS RULES ----------
-- This runs before every change and allows only these moves:
--   Workshop:  pending -> confirmed | declined | rescheduled (new time proposed),  confirmed -> completed
--   Customer:  pending | confirmed | rescheduled -> cancelled,
--              rescheduled -> confirmed (accepts the proposed time)
-- Anything else is rejected, so nobody can, for example, confirm their own booking.
create function public.enforce_booking_update()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  is_customer boolean := old.user_id = auth.uid();
  is_workshop boolean := exists (
    select 1 from public.workshops w where w.id = old.workshop_id and w.owner_id = auth.uid()
  );
  same_time boolean := new.preferred_date = old.preferred_date and new.preferred_slot = old.preferred_slot;
begin
  new.updated_at := now();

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

create trigger bookings_enforce_update
  before update on public.bookings
  for each row execute function public.enforce_booking_update();
