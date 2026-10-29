-- Workshop bookings now use an exact time slot (e.g. 10:00) instead of "morning / afternoon /
-- evening". Existing bookings keep their meaning: morning becomes 9:00, afternoon 14:00 and
-- evening 18:00. A slot that is already taken at a workshop cannot be requested again.

-- ---------- 1) The new time columns, filled from the old slots ----------
alter table public.bookings
  add column preferred_time time,
  add column proposed_time  time;

update public.bookings
set preferred_time = case preferred_slot
      when 'morning' then time '09:00'
      when 'afternoon' then time '14:00'
      else time '18:00'
    end,
    proposed_time = case proposed_slot
      when 'morning' then time '09:00'
      when 'afternoon' then time '14:00'
      when 'evening' then time '18:00'
    end;

alter table public.bookings alter column preferred_time set not null;

-- The old columns go (with the rule that tied the proposed date and slot together). The policy
-- for new bookings mentions proposed_slot, so it is removed first and recreated below.
drop policy "Users can create their own bookings" on public.bookings;
alter table public.bookings drop constraint if exists bookings_check;
alter table public.bookings drop column preferred_slot, drop column proposed_slot;

-- CREATE: a logged-in user books for themselves; a new booking is always "pending", with no
-- suggested time and no workshop note.
create policy "Users can create their own bookings"
  on public.bookings for insert
  to authenticated
  with check (
    auth.uid() = user_id
    and status = 'pending'
    and proposed_date is null
    and proposed_time is null
    and workshop_note is null
  );

-- A suggested new time needs both a date and a time, or neither.
alter table public.bookings
  add constraint bookings_proposed_time_complete
  check ((proposed_date is null) = (proposed_time is null));

comment on column public.bookings.preferred_time is 'The time slot the customer asked for, e.g. 10:00';
comment on column public.bookings.proposed_time is 'A different time slot suggested by the workshop';

-- The website may change the same things as before, now with times instead of slots.
revoke update on public.bookings from anon, authenticated;
grant update (status, preferred_date, preferred_time, proposed_date, proposed_time, workshop_note)
  on public.bookings to authenticated;

create index bookings_workshop_day_idx on public.bookings (workshop_id, preferred_date);

-- ---------- 2) Who may change what (same rules as before, with times) ----------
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
  same_time boolean := new.preferred_date = old.preferred_date and new.preferred_time = old.preferred_time;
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
     and new.proposed_time is not distinct from old.proposed_time then
    return new;
  end if;
  if is_customer and old.status = 'rescheduled' and new.status = 'confirmed'
     and new.preferred_date = old.proposed_date and new.preferred_time = old.proposed_time
     and new.proposed_date is null and new.proposed_time is null then
    return new;
  end if;

  raise exception 'This booking change is not allowed';
end;
$$;

-- ---------- 3) Taken slots ----------
-- The times already taken at a workshop on one day (waiting, confirmed, or suggested by the
-- workshop), without saying who booked them, so the booking form can grey them out.
create function public.workshop_taken_times(workshop_id bigint, day date)
returns setof time
language sql
stable
security definer
set search_path = ''
as $$
  select b.preferred_time from public.bookings b
  where b.workshop_id = workshop_taken_times.workshop_id and b.preferred_date = day
    and b.status in ('pending', 'confirmed')
  union
  select b.proposed_time from public.bookings b
  where b.workshop_id = workshop_taken_times.workshop_id and b.proposed_date = day
    and b.status = 'rescheduled';
$$;

grant execute on function public.workshop_taken_times(bigint, date) to anon, authenticated;

-- A new request for a slot someone already has is refused, in plain words.
create function public.check_booking_time_free()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.preferred_time in (select public.workshop_taken_times(new.workshop_id, new.preferred_date)) then
    raise exception 'That time was just taken. Please pick another slot';
  end if;
  return new;
end;
$$;

create trigger bookings_check_time_free
  before insert on public.bookings
  for each row execute function public.check_booking_time_free();

-- ---------- 4) Notifications say the exact time ----------
-- "Wed, 4 Nov, 10:00 am" (replaces the version that took a slot name).
drop function public.booking_time_label(date, text);

create function public.booking_time_label(day date, at time)
returns text
language sql
immutable
set search_path = ''
as $$
  select to_char(day + at, 'Dy, FMDD Mon, FMHH12:MI am');
$$;

create or replace function public.notify_booking_created()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.notify(
    (select w.manager_id from public.workshops w where w.id = new.workshop_id),
    'booking_new',
    'New booking request from ' || new.customer_name,
    new.car_name || ' · ' || public.booking_time_label(new.preferred_date, new.preferred_time),
    '/dashboard');
  return new;
end;
$$;

create or replace function public.notify_booking_status_changed()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  workshop_name text;
  manager uuid;
begin
  if new.status = old.status then
    return new;
  end if;

  select w.name, w.manager_id into workshop_name, manager
  from public.workshops w where w.id = new.workshop_id;

  if auth.uid() = new.user_id then
    perform public.notify(
      manager,
      'booking_customer',
      case new.status
        when 'cancelled' then new.customer_name || ' cancelled their booking'
        when 'confirmed' then new.customer_name || ' accepted the new time'
        else new.customer_name || ' updated their booking'
      end,
      new.car_name || ' · ' || public.booking_time_label(new.preferred_date, new.preferred_time),
      '/dashboard');
  else
    perform public.notify(
      new.user_id,
      'booking_update',
      case new.status
        when 'confirmed' then workshop_name || ' confirmed your booking'
        when 'rescheduled' then workshop_name || ' suggested another time'
        when 'declined' then workshop_name || ' could not take your booking'
        when 'completed' then 'Your ' || new.car_name || ' is done. How did ' || workshop_name || ' do?'
        else workshop_name || ' updated your booking'
      end,
      case new.status
        when 'rescheduled' then
          'New time: ' || public.booking_time_label(new.proposed_date, new.proposed_time)
          || coalesce('. "' || nullif(new.workshop_note, '') || '"', '')
        when 'completed' then 'Leave a review to help other owners find a good workshop.'
        when 'declined' then coalesce('"' || nullif(new.workshop_note, '') || '"', 'You can book another workshop.')
        else new.car_name || ' · ' || public.booking_time_label(new.preferred_date, new.preferred_time)
      end,
      '/bookings');
  end if;
  return new;
end;
$$;
