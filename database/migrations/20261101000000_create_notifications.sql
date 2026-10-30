-- Notifications: the bell in the top bar.
--
-- Rows are only ever written by the database itself, through the triggers below, never by the
-- website. So nobody can send a fake notification to someone else, and every notification can be
-- traced back to the trigger that wrote it (see "kind").
--
--   kind                  for                    written when
--   welcome               the new member         an account is created
--   booking_new           the workshop           a customer sends a booking request
--   booking_update        the customer           the workshop confirms, reschedules, declines or completes
--   booking_customer      the workshop           the customer cancels or accepts the new time
--   review_new            the workshop           a customer leaves a review
--   meet_going            the organiser          someone says "I'm going"
--   item_saved            the seller/organiser   someone saves their car, part or meet
--   application_new       admins                 someone applies to become a workshop or dealer
--   application_decided   the applicant          an admin approves or rejects the application
--   listing_reported      admins                 someone reports a car listing

-- ---------- TABLE ----------
create table public.notifications (
  id          bigint generated always as identity primary key,
  user_id     uuid not null references auth.users (id) on delete cascade, -- who it is for
  kind        text not null check (kind in (
                'welcome', 'booking_new', 'booking_update', 'booking_customer', 'review_new',
                'meet_going', 'item_saved', 'application_new', 'application_decided',
                'listing_reported')),
  title       text not null check (char_length(title) between 1 and 160),
  body        text not null default '' check (char_length(body) <= 300),
  link        text not null default '' check (char_length(link) <= 200), -- a page on the site, e.g. /bookings
  read_at     timestamptz,                                                -- empty until it is read
  created_at  timestamptz not null default now()
);

create index notifications_user_id_created_at_idx
  on public.notifications (user_id, created_at desc);

comment on table public.notifications is
  'The bell in the top bar. Written only by the notify_* triggers; people can only mark their own as read.';
comment on column public.notifications.kind is 'Which trigger wrote it, see the list at the top of the migration';
comment on column public.notifications.link is 'The page it opens, e.g. /bookings';
comment on column public.notifications.read_at is 'When it was read; empty means unread';

alter table public.notifications enable row level security;

create policy "Users can read their own notifications"
  on public.notifications for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Users can mark their own notifications as read"
  on public.notifications for update
  to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- The website may only fill in read_at. Adding rows is left to the triggers.
revoke insert, update, delete on public.notifications from anon, authenticated;
grant update (read_at) on public.notifications to authenticated;

-- New rows are pushed to the open website straight away (Supabase Realtime), so the bell rings live.
alter publication supabase_realtime add table public.notifications;

-- ---------- HELPER ----------
-- Writes one notification. Does nothing when there is nobody to tell (e.g. a workshop without a
-- manager). Only the triggers below can use it.
create function public.notify(recipient uuid, kind text, title text, body text, link text)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.notifications (user_id, kind, title, body, link)
  select recipient, kind, left(title, 160), left(coalesce(body, ''), 300), link
  where recipient is not null;
$$;

revoke execute on function public.notify(uuid, text, text, text, text) from public, anon, authenticated;

-- Writes the same notification to every admin.
create function public.notify_admins(kind text, title text, body text, link text)
returns void
language sql
security definer
set search_path = ''
as $$
  select public.notify(p.id, kind, title, body, link)
  from public.profiles p
  where p.role = 'admin';
$$;

revoke execute on function public.notify_admins(text, text, text, text) from public, anon, authenticated;

-- "Wed, 4 Nov, evening": a booking's date and part of the day, for messages.
create function public.booking_time_label(day date, slot text)
returns text
language sql
immutable
set search_path = ''
as $$
  select to_char(day, 'Dy, FMDD Mon') || ', ' || slot;
$$;

-- ---------- WELCOME ----------
create function public.notify_welcome()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.notify(
    new.id,
    'welcome',
    'Welcome to JDM Cornerz' || coalesce(', ' || nullif(new.display_name, ''), '') || '!',
    'Add your car to My garage to get road tax, insurance and service reminders.',
    '/garage');
  return new;
end;
$$;

create trigger profiles_notify_welcome
  after insert on public.profiles
  for each row execute function public.notify_welcome();

-- ---------- BOOKINGS ----------
create function public.notify_booking_created()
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
    new.car_name || ' · ' || public.booking_time_label(new.preferred_date, new.preferred_slot),
    '/dashboard');
  return new;
end;
$$;

create trigger bookings_notify_workshop
  after insert on public.bookings
  for each row execute function public.notify_booking_created();

-- When the status changes, the other side is told: the customer acted -> the workshop hears,
-- the workshop acted -> the customer hears.
create function public.notify_booking_status_changed()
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
      new.car_name || ' · ' || public.booking_time_label(new.preferred_date, new.preferred_slot),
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
          'New time: ' || public.booking_time_label(new.proposed_date, new.proposed_slot)
          || coalesce('. "' || nullif(new.workshop_note, '') || '"', '')
        when 'completed' then 'Leave a review to help other owners find a good workshop.'
        when 'declined' then coalesce('"' || nullif(new.workshop_note, '') || '"', 'You can book another workshop.')
        else new.car_name || ' · ' || public.booking_time_label(new.preferred_date, new.preferred_slot)
      end,
      '/bookings');
  end if;
  return new;
end;
$$;

create trigger bookings_notify_status_change
  after update of status on public.bookings
  for each row execute function public.notify_booking_status_changed();

-- ---------- REVIEWS ----------
create function public.notify_review_created()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.notify(
    (select w.manager_id from public.workshops w where w.id = new.workshop_id),
    'review_new',
    'New ' || new.rating || '-star review from ' || new.reviewer_name,
    coalesce(nullif(new.comment, ''), 'No comment, just stars.'),
    '/workshops/' || new.workshop_id);
  return new;
end;
$$;

create trigger reviews_notify_workshop
  after insert on public.reviews
  for each row execute function public.notify_review_created();

-- ---------- CAR MEETS ----------
create function public.notify_meet_joined()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  meet record;
begin
  select m.user_id, m.title into meet from public.car_meets m where m.id = new.car_meet_id;
  if meet.user_id = new.user_id then
    return new; -- the organiser joining their own meet
  end if;

  perform public.notify(
    meet.user_id,
    'meet_going',
    coalesce(
      nullif((select p.display_name from public.profiles p where p.id = new.user_id), ''),
      'Someone'
    ) || ' is going to your meet',
    meet.title || ' · ' || (select count(*) from public.car_meet_attendees a
                            where a.car_meet_id = new.car_meet_id) || ' going so far',
    '/meets/' || new.car_meet_id);
  return new;
end;
$$;

create trigger car_meet_attendees_notify_organiser
  after insert on public.car_meet_attendees
  for each row execute function public.notify_meet_joined();

-- ---------- SAVED ITEMS ----------
-- The seller or organiser hears that someone is interested (without saying who).
create function public.notify_item_saved()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  owner_id uuid;
  item_title text;
  item_link text;
begin
  if new.car_listing_id is not null then
    select c.user_id, c.title into owner_id, item_title from public.car_listings c where c.id = new.car_listing_id;
    item_link := '/cars/' || new.car_listing_id;
  elsif new.part_listing_id is not null then
    select p.user_id, p.title into owner_id, item_title from public.part_listings p where p.id = new.part_listing_id;
    item_link := '/parts/' || new.part_listing_id;
  else
    select m.user_id, m.title into owner_id, item_title from public.car_meets m where m.id = new.car_meet_id;
    item_link := '/meets/' || new.car_meet_id;
  end if;

  if owner_id = new.user_id then
    return new; -- saving your own listing
  end if;

  perform public.notify(
    owner_id,
    'item_saved',
    'Someone saved ' || item_title,
    'People are interested. Keep the details and photos up to date.',
    item_link);
  return new;
end;
$$;

create trigger saved_items_notify_owner
  after insert on public.saved_items
  for each row execute function public.notify_item_saved();

-- ---------- BUSINESS APPLICATIONS ----------
create function public.notify_application_created()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.notify_admins(
    'application_new',
    'New ' || new.business_type || ' application: ' || new.business_name,
    new.area || ', ' || new.state || ' · SSM ' || new.ssm_number,
    '/admin');
  return new;
end;
$$;

create trigger business_applications_notify_admins
  after insert on public.business_applications
  for each row execute function public.notify_application_created();

create function public.notify_application_decided()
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
        when 'workshop' then 'Your workshop is live. Booking requests will appear in your Workshop dashboard.'
        else 'Your listings now show the verified dealer badge.'
      end,
      case new.business_type when 'workshop' then '/dashboard' else '/cars/new' end);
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

create trigger business_applications_notify_applicant
  after update of status on public.business_applications
  for each row execute function public.notify_application_decided();

-- ---------- REPORTED CAR LISTINGS ----------
create function public.notify_listing_reported()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.notify_admins(
    'listing_reported',
    'A car listing was reported',
    (select c.title from public.car_listings c where c.id = new.car_listing_id)
      || ' · ' || replace(new.reason, '_', ' '),
    '/admin');
  return new;
end;
$$;

create trigger car_listing_reports_notify_admins
  after insert on public.car_listing_reports
  for each row execute function public.notify_listing_reported();

-- ---------- EXISTING ACCOUNTS ----------
-- Everyone who already has an account gets the welcome message too, so the bell is not empty.
insert into public.notifications (user_id, kind, title, body, link)
select
  p.id,
  'welcome',
  'Welcome to JDM Cornerz' || coalesce(', ' || nullif(p.display_name, ''), '') || '!',
  'Add your car to My garage to get road tax, insurance and service reminders.',
  '/garage'
from public.profiles p;
