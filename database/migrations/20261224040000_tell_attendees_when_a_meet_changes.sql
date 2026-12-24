-- People who said "I'm going" hear about it when the organiser moves a meet to another time or
-- place, or removes it. Without this they could drive to a meet that is not there.

alter table public.notifications drop constraint notifications_kind_check;
alter table public.notifications add constraint notifications_kind_check check (kind in (
  'welcome', 'booking_new', 'booking_update', 'booking_customer', 'review_new',
  'meet_going', 'item_saved', 'application_new', 'application_decided', 'listing_reported',
  'rental_request', 'rental_update', 'rental_cancelled',
  'service_request', 'service_update', 'service_cancelled',
  'purchase_request', 'purchase_update', 'part_alert', 'meet_changed'));

create function public.notify_meet_changed()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.notify(
    a.user_id,
    'meet_changed',
    new.title || ' has a new time or place',
    public.rental_time_label(new.starts_at) || ' · ' || new.venue || ', ' || new.area,
    '/meets/' || new.id)
  from public.car_meet_attendees a
  where a.car_meet_id = new.id and a.user_id is distinct from new.user_id;
  return new;
end;
$$;

create trigger car_meets_notify_changed
  after update on public.car_meets
  for each row
  when (new.starts_at > now()
        and (old.starts_at, old.venue, old.area, old.state)
            is distinct from (new.starts_at, new.venue, new.area, new.state))
  execute function public.notify_meet_changed();

-- Before the delete, because the list of who is going is deleted together with the meet.
create function public.notify_meet_removed()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.notify(
    a.user_id,
    'meet_changed',
    old.title || ' is cancelled',
    'It was planned for ' || public.rental_time_label(old.starts_at) || '. Take a look at the other meets.',
    '/meets')
  from public.car_meet_attendees a
  where a.car_meet_id = old.id and a.user_id is distinct from old.user_id;
  return old;
end;
$$;

create trigger car_meets_notify_removed
  before delete on public.car_meets
  for each row
  when (old.starts_at > now())
  execute function public.notify_meet_removed();
