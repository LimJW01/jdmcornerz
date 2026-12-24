-- Businesses look after themselves, without an admin or the SQL editor:
--   1) A workshop edits its own page: address, phone, opening hours, brands, specialties.
--   2) Car service businesses (towing, road tax...) can apply like workshops do. Once approved they
--      have their own page, price and dashboard to answer appointments.
--   3) Plans change: a workshop can move a confirmed booking, and a workshop, service vendor or car
--      owner can back out after saying yes. The customer is told straight away.
--   4) Closing the account of a business also removes its page, and tells its customers.


-- ---------- 1) A WORKSHOP'S OWN PAGE ----------
alter table public.workshops
  add column address        text not null default '' check (char_length(address) <= 200),
  add column contact_phone  text not null default '' check (char_length(contact_phone) <= 20),
  add column opening_hours  text not null default '' check (char_length(opening_hours) <= 200),
  add constraint workshops_area_check check (char_length(area) between 2 and 60),
  add constraint workshops_description_check check (char_length(description) <= 1000);

comment on column public.workshops.contact_phone is 'Shown on the workshop''s page; empty until the workshop fills it in';
comment on column public.workshops.opening_hours is 'In the workshop''s own words, e.g. "Mon to Sat, 9 am to 6 pm"';

create policy "Managers can edit their own workshop page"
  on public.workshops for update
  to authenticated
  using (auth.uid() = manager_id) with check (auth.uid() = manager_id);

-- Not the name (an admin checked it with SSM), the badge, the rating or who manages it.
revoke update on public.workshops from anon, authenticated;
grant update (area, state, address, contact_phone, opening_hours, brands, specialties, description)
  on public.workshops to authenticated;


-- ---------- 2) CAR SERVICE BUSINESSES ----------
alter table public.profiles drop constraint profiles_role_check;
alter table public.profiles add constraint profiles_role_check
  check (role in ('owner', 'workshop', 'dealer', 'service', 'admin'));
comment on column public.profiles.role is
  'owner (car owner, the default), workshop, dealer, service or admin. Changed only by an admin approving a business.';

alter table public.business_applications drop constraint business_applications_business_type_check;
alter table public.business_applications
  add constraint business_applications_business_type_check
    check (business_type in ('workshop', 'dealer', 'service')),
  add column service_category text
    check (service_category in ('road_tax', 'insurance', 'inspection', 'jpj_runner', 'towing')),
  add constraint business_applications_service_category_needed
    check ((business_type = 'service') = (service_category is not null));

-- Approving also creates the page of a workshop or a car service, run by the applicant.
create or replace function public.approve_business_application(application_id bigint)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  application public.business_applications;
begin
  if not public.is_admin() then
    raise exception 'Only an admin can approve applications';
  end if;

  select * into application
    from public.business_applications
   where id = application_id and status = 'pending';
  if not found then
    raise exception 'This application is not waiting for a decision';
  end if;

  -- An admin who applies (for testing) keeps the admin role.
  update public.profiles
     set role = application.business_type
   where id = application.user_id and role <> 'admin';

  if application.business_type = 'workshop' then
    insert into public.workshops (name, area, state, brands, specialties, description, verified, manager_id)
    values (application.business_name, application.area, application.state, application.brands,
            application.specialties, application.description, true, application.user_id);
  elsif application.business_type = 'service' then
    -- The price starts at 0 ("ask for a price") until the business sets it.
    insert into public.service_vendors
      (category, name, area, state, description, contact_phone, price_from, verified, manager_id)
    values (application.service_category, application.business_name, application.area,
            application.state, application.description, application.contact_phone, 0, true,
            application.user_id);
  end if;

  update public.business_applications set status = 'approved' where id = application_id;
end;
$$;

create or replace function public.notify_application_decided()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.status = old.status or new.status = 'pending' then
    return new;
  end if;

  if new.status = 'approved' then
    perform public.notify(
      new.user_id,
      'application_decided',
      new.business_name || ' is approved!',
      case new.business_type
        when 'workshop' then 'Your workshop is live. Add your address, phone and opening hours to its page.'
        when 'service' then 'Your service is live. Set your price, and answer appointments on your dashboard.'
        else 'Your listings now show the verified dealer badge.'
      end,
      case new.business_type
        when 'workshop' then '/dashboard/page'
        when 'service' then '/services/dashboard'
        else '/cars/new'
      end);
  else
    perform public.notify(
      new.user_id,
      'application_decided',
      new.business_name || ' was not approved',
      coalesce(nullif(new.admin_note, ''), 'You can check your details and apply again.'),
      '/business');
  end if;
  return new;
end;
$$;

-- A vendor's manager edits their own page; admins edit the ones without a manager.
drop policy "Admins can update service vendors" on public.service_vendors;
create policy "Managers and admins can edit a service vendor's page"
  on public.service_vendors for update
  to authenticated
  using (public.can_manage_service_vendor(id)) with check (public.can_manage_service_vendor(id));

revoke update on public.service_vendors from anon, authenticated;
grant update (area, state, description, contact_phone, price_from, price_unit, turnaround, comes_to_you)
  on public.service_vendors to authenticated;

-- Vendor managers now have a page to answer on, so their messages link to it.
create or replace function public.notify_service_vendor(vendor public.service_vendors, kind text, title text, body text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if vendor.manager_id is not null then
    perform public.notify(vendor.manager_id, kind, title, body, '/services/dashboard');
  else
    perform public.notify_admins(kind, title, body, '/admin');
  end if;
end;
$$;


-- ---------- 3) CHANGED PLANS ----------
-- Backing out after a yes uses the same status as saying no ("declined", "rejected"), so the
-- customer can tell it apart from a cancellation of their own.

-- Workshop:  pending   -> confirmed | declined | rescheduled (new time suggested)
--            confirmed -> completed | declined | rescheduled
-- Customer:  pending | confirmed | rescheduled -> cancelled,
--            rescheduled -> confirmed (accepts the suggested time)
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
  if is_workshop and same_time and new.proposed_date is null and (
       (old.status = 'pending' and new.status in ('confirmed', 'declined'))
       or (old.status = 'confirmed' and new.status in ('completed', 'declined'))
     ) then
    return new;
  end if;
  if is_workshop and same_time and old.status in ('pending', 'confirmed')
     and new.status = 'rescheduled' and new.proposed_date is not null then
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

create or replace function public.notify_booking_status_changed()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  workshop_name text;
  manager uuid;
  -- The workshop's message, only when it was written with this change.
  message text := case when new.workshop_note is distinct from old.workshop_note
                       then '"' || nullif(new.workshop_note, '') || '"' end;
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
      case
        when new.status = 'confirmed' then workshop_name || ' confirmed your booking'
        when new.status = 'rescheduled' then workshop_name || ' suggested another time'
        when new.status = 'declined' and old.status = 'confirmed' then workshop_name || ' had to cancel your booking'
        when new.status = 'declined' then workshop_name || ' could not take your booking'
        when new.status = 'completed' then 'Your ' || new.car_name || ' is done. How did ' || workshop_name || ' do?'
        else workshop_name || ' updated your booking'
      end,
      case new.status
        when 'rescheduled' then
          'New time: ' || public.booking_time_label(new.proposed_date, new.proposed_time)
          || coalesce('. ' || message, '')
        when 'completed' then 'Leave a review to help other owners find a good workshop.'
        when 'declined' then
          public.booking_time_label(new.preferred_date, new.preferred_time) || '. '
          || coalesce(message, 'You can book another time or workshop.')
        else new.car_name || ' · ' || public.booking_time_label(new.preferred_date, new.preferred_time)
      end,
      '/bookings');
  end if;
  return new;
end;
$$;

-- Service vendor: pending -> confirmed | declined, confirmed -> completed | declined
-- Customer:       pending | confirmed -> cancelled (see the car services migrations)
create or replace function public.enforce_service_appointment_update()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  is_customer boolean := old.user_id = auth.uid();
  is_vendor boolean := public.can_manage_service_vendor(old.service_vendor_id);
begin
  new.updated_at := now();

  -- Changes made in the Supabase dashboard (no logged-in user) are always allowed.
  if auth.uid() is null then
    return new;
  end if;

  if not is_vendor and new.vendor_note is distinct from old.vendor_note then
    raise exception 'Only the vendor can write the vendor''s note';
  end if;

  if is_vendor and old.status = 'pending' and new.status in ('confirmed', 'declined') then
    return new;
  end if;
  if is_vendor and old.status = 'confirmed' and new.status in ('completed', 'declined') then
    return new;
  end if;
  if is_customer and new.status = 'cancelled'
     and (old.status = 'pending' or (old.status = 'confirmed' and old.appointment_at > now())) then
    return new;
  end if;

  raise exception 'This appointment change is not allowed';
end;
$$;

-- Car owner: pending  -> accepted (before the pick-up time; the price becomes the offer, or the
--                        listed price) | rejected
--            accepted -> rejected, before the pick-up time
-- Renter:    pending | accepted -> cancelled, before the pick-up time
create or replace function public.enforce_rental_booking_update()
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
  if is_owner and new.status = 'rejected'
     and (old.status = 'pending' or (old.status = 'accepted' and old.pickup_at > now())) then
    return new;
  end if;
  if is_renter and old.status in ('pending', 'accepted') and new.status = 'cancelled'
     and old.pickup_at > now() then
    return new;
  end if;

  raise exception 'This booking change is not allowed';
end;
$$;

create or replace function public.notify_service_appointment_changed()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  vendor public.service_vendors;
begin
  if new.status = old.status then
    return new;
  end if;
  select * into vendor from public.service_vendors where id = new.service_vendor_id;

  if new.status = 'cancelled' then
    perform public.notify_service_vendor(
      vendor,
      'service_cancelled',
      new.customer_name || ' cancelled their appointment with ' || vendor.name,
      new.car_name || ' (' || new.plate_number || ') · ' || public.rental_time_label(new.appointment_at));
  else
    perform public.notify(
      new.user_id,
      'service_update',
      case
        when new.status = 'confirmed' then vendor.name || ' confirmed your appointment'
        when new.status = 'declined' and old.status = 'confirmed' then vendor.name || ' had to cancel your appointment'
        when new.status = 'declined' then vendor.name || ' could not take your appointment'
        when new.status = 'completed' then vendor.name || ' marked your appointment as done'
        else vendor.name || ' updated your appointment'
      end,
      -- the vendor's message, only when it was written with this change
      coalesce(case when new.vendor_note is distinct from old.vendor_note
                    then '"' || nullif(new.vendor_note, '') || '"' end,
               public.rental_time_label(new.appointment_at) || ' · ' || new.car_name),
      '/bookings');
  end if;
  return new;
end;
$$;

create or replace function public.notify_rental_status_changed()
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
      car.owner_name || case
        when old.status = 'accepted' then ' had to cancel your rental of '
        when new.offer_total is null then ' declined your request for '
        else ' declined your offer for '
      end || car.title,
      coalesce('"' || nullif(new.owner_note, '') || '"', 'Try other dates, or another car.'),
      '/rentals/mine?tab=trips');
  end if;
  return new;
end;
$$;


-- ---------- CLOSING THE ACCOUNT OF A BUSINESS ----------
-- The business page goes together with the account that runs it, so nobody can book a business that
-- can no longer answer. Customers who still had a booking are told.
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'You need to be logged in to delete your account';
  end if;

  perform public.notify(
    b.user_id,
    'booking_update',
    w.name || ' is no longer on JDM Cornerz',
    'Your booking for ' || to_char(b.preferred_date, 'Dy, FMDD Mon') || ' is cancelled. Take a look at the other workshops.',
    '/workshops')
  from public.bookings b
  join public.workshops w on w.id = b.workshop_id
  where w.manager_id = auth.uid() and b.user_id <> auth.uid()
    and b.status in ('pending', 'rescheduled', 'confirmed');

  perform public.notify(
    a.user_id,
    'service_cancelled',
    v.name || ' is no longer on JDM Cornerz',
    'Your appointment for ' || public.rental_time_label(a.appointment_at) || ' is cancelled. Take a look at the other vendors.',
    '/services')
  from public.service_appointments a
  join public.service_vendors v on v.id = a.service_vendor_id
  where v.manager_id = auth.uid() and a.user_id <> auth.uid()
    and a.status in ('pending', 'confirmed');

  delete from public.workshops where manager_id = auth.uid();
  delete from public.service_vendors where manager_id = auth.uid();
  delete from auth.users where id = auth.uid();
end;
$$;
