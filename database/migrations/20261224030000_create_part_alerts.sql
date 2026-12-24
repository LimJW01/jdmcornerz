-- Part alerts: a member looking for a part for, say, an FD3S is told as soon as one is posted.
--
-- part_alerts   one row per chassis code a member is waiting for

create table public.part_alerts (
  id          bigint generated always as identity primary key,
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  chassis     text not null check (chassis = upper(trim(chassis)) and char_length(chassis) between 2 and 20),
  created_at  timestamptz not null default now(),
  unique (user_id, chassis)
);

comment on table public.part_alerts is
  'Chassis codes members want parts for; notify_part_alerts tells them when a matching part is posted.';

alter table public.part_alerts enable row level security;

create policy "Users can read their own part alerts"
  on public.part_alerts for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Users can add part alerts for themselves"
  on public.part_alerts for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can remove their own part alerts"
  on public.part_alerts for delete
  to authenticated
  using (auth.uid() = user_id);

revoke insert, update on public.part_alerts from anon, authenticated;
grant insert (chassis) on public.part_alerts to authenticated;

-- At most 20 per person.
create function public.limit_part_alerts()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select count(*) from public.part_alerts a where a.user_id = new.user_id) >= 20 then
    raise exception 'You can have up to 20 part alerts. Remove one to add another';
  end if;
  return new;
end;
$$;

create trigger part_alerts_limit
  before insert on public.part_alerts
  for each row execute function public.limit_part_alerts();

-- ---------- THE MESSAGE ----------
alter table public.notifications drop constraint notifications_kind_check;
alter table public.notifications add constraint notifications_kind_check check (kind in (
  'welcome', 'booking_new', 'booking_update', 'booking_customer', 'review_new',
  'meet_going', 'item_saved', 'application_new', 'application_decided', 'listing_reported',
  'rental_request', 'rental_update', 'rental_cancelled',
  'service_request', 'service_update', 'service_cancelled',
  'purchase_request', 'purchase_update', 'part_alert'));

-- A part can fit several cars ("S14 / S15"), so the code may be anywhere in its chassis field.
create function public.notify_part_alerts()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.notify(
    a.user_id,
    'part_alert',
    'New part for ' || a.chassis || ': ' || new.title,
    'RM ' || to_char(new.price, 'FM999,999,999') || ' · ' || new.state,
    '/parts/' || new.id)
  from public.part_alerts a
  where a.user_id is distinct from new.user_id
    and position(a.chassis in upper(new.chassis)) > 0;
  return new;
end;
$$;

create trigger part_listings_notify_alerts
  after insert on public.part_listings
  for each row execute function public.notify_part_alerts();
