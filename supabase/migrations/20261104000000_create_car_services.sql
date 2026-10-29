-- Car services: road tax, insurance, inspections, JPJ runners and towing.
--
--   service_vendors       businesses offering one of these services (added by admins for now;
--                         manager_id is the account that runs it, like workshops.manager_id)
--   service_appointments  a member's appointment with a vendor: date and time, car and plate,
--                         where the car is (for towing and vendors who come to you), and the
--                         price shown when booking. Paid at the appointment, or for towing,
--                         claimed from the member's insurance.
--
-- Official channels (JPJ, MyEG, Puspakom...) are only linked from the website, never listed here:
-- JDM Cornerz takes no bookings or payments in another company's name.

-- ---------- VENDORS ----------
create table public.service_vendors (
  id             bigint generated always as identity primary key,
  manager_id     uuid references auth.users (id) on delete set null, -- empty: run by our admins
  category       text not null check (category in ('road_tax', 'insurance', 'inspection', 'jpj_runner', 'towing')),
  name           text not null check (char_length(name) between 2 and 80),
  area           text not null check (char_length(area) between 2 and 60),
  state          text not null check (char_length(state) between 1 and 40),
  description    text not null default '' check (char_length(description) <= 1000),
  contact_phone  text not null check (char_length(contact_phone) between 7 and 20),
  price_from     integer not null check (price_from between 0 and 100000),  -- whole Ringgit
  price_unit     text not null default '' check (char_length(price_unit) <= 40), -- e.g. "service fee"
  turnaround     text not null default '' check (char_length(turnaround) <= 40), -- e.g. "Same day"
  comes_to_you   boolean not null default false,                           -- collects the car or documents
  verified       boolean not null default false,
  created_at     timestamptz not null default now()
);

create index service_vendors_category_idx on public.service_vendors (category);
create index service_vendors_manager_id_idx on public.service_vendors (manager_id);

comment on table public.service_vendors is
  'Businesses offering road tax, insurance, inspection, JPJ runner or towing services. Added by admins';
comment on column public.service_vendors.price_from is 'Starting price in whole Ringgit';
comment on column public.service_vendors.comes_to_you is 'True when the vendor collects the car or documents from the customer';

alter table public.service_vendors enable row level security;

create policy "Anyone can read service vendors"
  on public.service_vendors for select
  using (true);

create policy "Admins can add service vendors"
  on public.service_vendors for insert
  to authenticated
  with check (public.is_admin());

create policy "Admins can update service vendors"
  on public.service_vendors for update
  to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "Admins can delete service vendors"
  on public.service_vendors for delete
  to authenticated
  using (public.is_admin());

-- ---------- APPOINTMENTS ----------
create table public.service_appointments (
  id                  bigint generated always as identity primary key,
  service_vendor_id   bigint not null references public.service_vendors (id) on delete cascade,
  user_id             uuid   not null default auth.uid() references auth.users (id) on delete cascade, -- the customer
  customer_name       text not null check (char_length(customer_name) between 1 and 60),
  contact_phone       text not null check (char_length(contact_phone) between 7 and 20),
  car_name            text not null check (char_length(car_name) between 1 and 100),
  plate_number        text not null check (char_length(plate_number) between 2 and 12),     -- e.g. WXY 1234
  appointment_at      timestamptz not null,
  location            text not null default '' check (char_length(location) <= 200),     -- where the car is
  note                text not null default '' check (char_length(note) <= 500),
  quoted_price        integer not null default 0,                                         -- filled in by the trigger
  payment_method      text not null default 'pay_at_service'
                      check (payment_method in ('pay_at_service', 'insurance_claim')),
  insurer             text not null default '' check (char_length(insurer) <= 60),       -- for insurance claims
  status              text not null default 'pending'
                      check (status in ('pending', 'confirmed', 'declined', 'cancelled', 'completed')),
  vendor_note         text not null default '' check (char_length(vendor_note) <= 500),
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

create index service_appointments_vendor_idx on public.service_appointments (service_vendor_id, appointment_at);
create index service_appointments_user_id_idx on public.service_appointments (user_id, appointment_at desc);

comment on table public.service_appointments is
  'Appointments with service vendors; the vendor (or an admin) confirms, the customer can cancel';
comment on column public.service_appointments.quoted_price is 'The vendor''s starting price when the appointment was made';
comment on column public.service_appointments.location is 'Where the car is: an address or GPS coordinates';
comment on column public.service_appointments.payment_method is
  'pay_at_service, or insurance_claim (towing covered by the member''s insurance). No online payment yet';

-- True for the vendor's manager, and for admins (who answer for vendors without a manager).
create function public.can_manage_service_vendor(vendor_id bigint)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.is_admin() or exists (
    select 1 from public.service_vendors v where v.id = vendor_id and v.manager_id = auth.uid()
  );
$$;

alter table public.service_appointments enable row level security;

create policy "Customers and vendors can read service appointments"
  on public.service_appointments for select
  to authenticated
  using (auth.uid() = user_id or public.can_manage_service_vendor(service_vendor_id));

create policy "Users can make service appointments as themselves"
  on public.service_appointments for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Customers and vendors can update service appointments"
  on public.service_appointments for update
  to authenticated
  using (auth.uid() = user_id or public.can_manage_service_vendor(service_vendor_id));

revoke update on public.service_appointments from anon, authenticated;
grant update (status, vendor_note) on public.service_appointments to authenticated;

-- A new appointment: checked, and the price copied from the vendor. The website cannot set them.
create function public.set_service_appointment_details()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  vendor public.service_vendors;
begin
  select * into vendor from public.service_vendors where id = new.service_vendor_id;
  if vendor.id is null then
    raise exception 'This service is no longer available';
  end if;
  -- A tow can be "as soon as possible"; anything else needs an hour's notice.
  if vendor.category = 'towing' then
    if new.appointment_at < now() - interval '10 minutes' then
      raise exception 'Please choose a time from now on';
    end if;
    if char_length(trim(new.location)) < 3 then
      raise exception 'Please say where the car is, so the tow truck can find it';
    end if;
  elsif new.appointment_at < now() + interval '1 hour' then
    raise exception 'Please choose a time at least one hour from now';
  end if;

  -- Only a tow can be claimed from insurance, and then the insurer must be named.
  if new.payment_method = 'insurance_claim' then
    if vendor.category <> 'towing' then
      new.payment_method := 'pay_at_service';
    elsif char_length(trim(new.insurer)) < 2 then
      raise exception 'Please name your insurer for an insurance claim';
    end if;
  end if;
  if new.payment_method = 'pay_at_service' then
    new.insurer := '';
  end if;

  new.plate_number := upper(trim(new.plate_number));
  new.quoted_price := vendor.price_from;
  new.status := 'pending';
  new.vendor_note := '';
  return new;
end;
$$;

create trigger service_appointments_set_details
  before insert on public.service_appointments
  for each row execute function public.set_service_appointment_details();

-- Who may change what:
--   vendor (or admin)  pending -> confirmed or declined; confirmed -> completed
--   customer           pending or confirmed -> cancelled, before the appointment
create function public.enforce_service_appointment_update()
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
  if is_vendor and old.status = 'confirmed' and new.status = 'completed' then
    return new;
  end if;
  if is_customer and old.status in ('pending', 'confirmed') and new.status = 'cancelled'
     and old.appointment_at > now() then
    return new;
  end if;

  raise exception 'This appointment change is not allowed';
end;
$$;

create trigger service_appointments_enforce_update
  before update on public.service_appointments
  for each row execute function public.enforce_service_appointment_update();

-- ---------- NOTIFICATIONS ----------
alter table public.notifications drop constraint notifications_kind_check;
alter table public.notifications add constraint notifications_kind_check check (kind in (
  'welcome', 'booking_new', 'booking_update', 'booking_customer', 'review_new',
  'meet_going', 'item_saved', 'application_new', 'application_decided', 'listing_reported',
  'rental_request', 'rental_update', 'rental_cancelled',
  'service_request', 'service_update', 'service_cancelled'));

-- Tells the vendor's manager, or every admin when the vendor has no manager. Admins answer on the
-- Admin page; vendor managers do not have a page of their own yet, so their message has no link.
-- (rental_time_label, from the create_car_rentals migration, formats the time in Malaysian time.)
create function public.notify_service_vendor(vendor public.service_vendors, kind text, title text, body text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if vendor.manager_id is not null then
    perform public.notify(vendor.manager_id, kind, title, body, '');
  else
    perform public.notify_admins(kind, title, body, '/admin');
  end if;
end;
$$;

revoke execute on function public.notify_service_vendor(public.service_vendors, text, text, text)
  from public, anon, authenticated;

create function public.notify_service_appointment_made()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  vendor public.service_vendors;
begin
  select * into vendor from public.service_vendors where id = new.service_vendor_id;
  perform public.notify_service_vendor(
    vendor,
    'service_request',
    'New appointment for ' || vendor.name || ' from ' || new.customer_name,
    new.car_name || ' (' || new.plate_number || ') · ' || public.rental_time_label(new.appointment_at));
  return new;
end;
$$;

create trigger service_appointments_notify_vendor
  after insert on public.service_appointments
  for each row execute function public.notify_service_appointment_made();

create function public.notify_service_appointment_changed()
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
      case new.status
        when 'confirmed' then vendor.name || ' confirmed your appointment'
        when 'declined' then vendor.name || ' could not take your appointment'
        when 'completed' then vendor.name || ' marked your appointment as done'
        else vendor.name || ' updated your appointment'
      end,
      coalesce('"' || nullif(new.vendor_note, '') || '"',
               public.rental_time_label(new.appointment_at) || ' · ' || new.car_name),
      '/bookings');
  end if;
  return new;
end;
$$;

create trigger service_appointments_notify_status_change
  after update of status on public.service_appointments
  for each row execute function public.notify_service_appointment_changed();
