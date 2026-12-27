-- Job quotes: an owner describes a job once, workshops answer with a price, and the owner books the
-- one they like.
--
-- quote_requests   the job: which car, what it needs, where, with photos
-- workshop_quotes  one workshop's price for that job (one per workshop, which it can still change)
--
-- Booking a quote is a normal booking with quote_request_id filled in: the database copies the car,
-- the job and the price from the quote, so both sides see what was agreed. The request then stops
-- taking quotes. If that booking is declined or cancelled, it opens again.
--
-- A request shows no name or phone number: a workshop only gets those with the booking.

-- ---------- 1) TABLES ----------
create table public.quote_requests (
  id           bigint generated always as identity primary key,
  user_id      uuid not null default auth.uid() references auth.users (id) on delete cascade, -- the car owner
  car_name     text not null check (char_length(car_name) between 1 and 100),
  brand        text not null check (char_length(brand) between 1 and 40),
  state        text not null check (char_length(state) between 1 and 40),
  problem      text not null check (char_length(problem) between 10 and 1000),
  photo_paths  text[] not null default '{}' check (cardinality(photo_paths) <= 8),
  status       text not null default 'open' check (status in ('open', 'booked', 'closed')),
  expires_at   timestamptz not null default now() + interval '14 days',
  created_at   timestamptz not null default now()
);

create index quote_requests_user_id_idx on public.quote_requests (user_id);
create index quote_requests_status_created_at_idx on public.quote_requests (status, created_at desc);

comment on table public.quote_requests is
  'Jobs owners want a price for. Every workshop manager can read the open ones.';
comment on column public.quote_requests.expires_at is
  'No new quotes after this; the owner can still book the ones that came in';

create table public.workshop_quotes (
  id                bigint generated always as identity primary key,
  quote_request_id  bigint not null references public.quote_requests (id) on delete cascade,
  workshop_id       bigint not null references public.workshops (id) on delete cascade,
  price             integer not null check (price between 1 and 1000000),              -- whole Ringgit
  message           text not null check (char_length(message) between 5 and 500),      -- what is included
  chosen            boolean not null default false,                                    -- the owner booked it
  created_at        timestamptz not null default now(),
  unique (quote_request_id, workshop_id)
);

create index workshop_quotes_workshop_id_idx on public.workshop_quotes (workshop_id);

comment on table public.workshop_quotes is
  'A workshop''s price for a quote request. Only that workshop''s manager and the owner can read it.';

alter table public.bookings
  add column quote_request_id bigint references public.quote_requests (id) on delete cascade,
  add column quoted_price integer;

create index bookings_quote_request_id_idx on public.bookings (quote_request_id);

comment on column public.bookings.quote_request_id is 'The job quote this booking came from, if any';
comment on column public.bookings.quoted_price is 'The price in that quote when it was booked';


-- ---------- 2) WHO CAN DO WHAT ----------
-- The two tables look at each other, so this check reads past the security rules of the first.
create function public.owns_quote_request(request_id bigint)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.quote_requests r where r.id = request_id and r.user_id = auth.uid());
$$;

revoke execute on function public.owns_quote_request(bigint) from public, anon;
grant execute on function public.owns_quote_request(bigint) to authenticated;

alter table public.quote_requests enable row level security;

create policy "Owners can read their own quote requests"
  on public.quote_requests for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Workshops can read open quote requests and the ones they quoted"
  on public.quote_requests for select
  to authenticated
  using (
    (
      status = 'open' and expires_at > now()
      and exists (select 1 from public.workshops w where w.manager_id = auth.uid())
    )
    or exists (
      select 1 from public.workshop_quotes q
      join public.workshops w on w.id = q.workshop_id
      where q.quote_request_id = quote_requests.id and w.manager_id = auth.uid()
    )
  );

create policy "Users can ask for quotes for themselves"
  on public.quote_requests for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Owners can close their open quote requests"
  on public.quote_requests for update
  to authenticated
  using (auth.uid() = user_id and status = 'open')
  with check (auth.uid() = user_id and status = 'closed');

revoke all on public.quote_requests from anon, authenticated;
grant select on public.quote_requests to authenticated;
grant insert (car_name, brand, state, problem, photo_paths) on public.quote_requests to authenticated;
grant update (status) on public.quote_requests to authenticated;

alter table public.workshop_quotes enable row level security;

create policy "The owner and the workshop can read a quote"
  on public.workshop_quotes for select
  to authenticated
  using (
    public.owns_quote_request(quote_request_id)
    or exists (select 1 from public.workshops w where w.id = workshop_id and w.manager_id = auth.uid())
  );

create policy "Managers can send quotes from their workshop"
  on public.workshop_quotes for insert
  to authenticated
  with check (exists (select 1 from public.workshops w where w.id = workshop_id and w.manager_id = auth.uid()));

create policy "Managers can change the quotes of their workshop"
  on public.workshop_quotes for update
  to authenticated
  using (exists (select 1 from public.workshops w where w.id = workshop_id and w.manager_id = auth.uid()))
  with check (exists (select 1 from public.workshops w where w.id = workshop_id and w.manager_id = auth.uid()));

create policy "Managers can withdraw quotes that are not booked"
  on public.workshop_quotes for delete
  to authenticated
  using (
    not chosen
    and exists (select 1 from public.workshops w where w.id = workshop_id and w.manager_id = auth.uid())
  );

revoke all on public.workshop_quotes from anon, authenticated;
grant select, delete on public.workshop_quotes to authenticated;
grant insert (quote_request_id, workshop_id, price, message) on public.workshop_quotes to authenticated;
grant update (price, message) on public.workshop_quotes to authenticated;

grant insert (quote_request_id, quoted_price) on public.bookings to authenticated;


-- ---------- 3) RULES ----------
create trigger quote_requests_check_photo_paths
  before insert on public.quote_requests
  for each row execute function public.check_photo_paths();

-- Every request reaches many workshops, so nobody can send them out endlessly.
create function public.limit_quote_requests()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (
    select count(*) from public.quote_requests r
    where r.user_id = new.user_id and r.created_at > now() - interval '1 day'
  ) >= 5 then
    raise exception 'You can ask for quotes 5 times a day. Please try again tomorrow';
  end if;
  return new;
end;
$$;

create trigger quote_requests_limit
  before insert on public.quote_requests
  for each row execute function public.limit_quote_requests();

create function public.check_workshop_quote()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  request public.quote_requests;
begin
  select * into request from public.quote_requests r where r.id = new.quote_request_id for share;
  if request.id is null or request.status <> 'open' then
    raise exception 'The customer has already booked or closed this request';
  end if;
  if request.expires_at <= now() then
    raise exception 'This request has expired';
  end if;
  if request.user_id = auth.uid() then
    raise exception 'You cannot quote for your own request';
  end if;
  return new;
end;
$$;

create trigger workshop_quotes_check
  before insert or update of price, message on public.workshop_quotes
  for each row execute function public.check_workshop_quote();

-- A booking made from a quote is for exactly that job at exactly that price.
create function public.apply_quote_to_booking()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  request public.quote_requests;
  quote public.workshop_quotes;
begin
  if new.quote_request_id is null then
    new.quoted_price := null;
    return new;
  end if;

  select * into request from public.quote_requests r
  where r.id = new.quote_request_id and r.user_id = new.user_id for update;
  if request.id is null or request.status <> 'open' then
    raise exception 'You have already booked or closed this quote request';
  end if;
  select * into quote from public.workshop_quotes q
  where q.quote_request_id = request.id and q.workshop_id = new.workshop_id for update;
  if quote.id is null then
    raise exception 'The workshop has taken this quote back. Please choose another one';
  end if;
  if new.quoted_price is distinct from quote.price then
    raise exception 'The workshop has just changed its price to RM %. Please open the quote again',
      to_char(quote.price, 'FM999,999,999');
  end if;

  new.car_name := request.car_name;
  new.problem := request.problem;
  update public.quote_requests set status = 'booked' where id = request.id;
  update public.workshop_quotes set chosen = true where id = quote.id;
  return new;
end;
$$;

create trigger bookings_apply_quote
  before insert on public.bookings
  for each row execute function public.apply_quote_to_booking();

-- The booking will not happen (declined, cancelled, or its workshop left the site): the owner can
-- pick another quote.
create function public.reopen_quote_request()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.workshop_quotes set chosen = false
  where quote_request_id = old.quote_request_id and chosen;
  update public.quote_requests set status = 'open'
  where id = old.quote_request_id and status = 'booked';
  return null;
end;
$$;

create trigger bookings_reopen_quote_request
  after update of status on public.bookings
  for each row when (
    old.quote_request_id is not null and new.status in ('declined', 'cancelled') and old.status <> new.status
  )
  execute function public.reopen_quote_request();

create trigger bookings_reopen_quote_request_when_removed
  after delete on public.bookings
  for each row when (old.quote_request_id is not null and old.status in ('pending', 'rescheduled', 'confirmed'))
  execute function public.reopen_quote_request();


-- ---------- 4) NOTIFICATIONS ----------
--   quote_request  workshops in the same state that work on that brand   an owner asks for quotes
--   quote_new      the owner                                             a workshop sends or changes a quote
alter table public.notifications drop constraint notifications_kind_check;
alter table public.notifications add constraint notifications_kind_check check (kind in (
  'welcome', 'booking_new', 'booking_update', 'booking_customer', 'review_new',
  'meet_going', 'item_saved', 'application_new', 'application_decided', 'listing_reported',
  'rental_request', 'rental_update', 'rental_cancelled',
  'service_request', 'service_update', 'service_cancelled',
  'purchase_request', 'purchase_update', 'part_alert', 'meet_changed',
  'quote_request', 'quote_new'));

create function public.notify_quote_requested()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.notify(
    w.manager_id,
    'quote_request',
    'Quote wanted: ' || new.car_name,
    new.state || ' · ' || new.problem,
    '/dashboard/quotes')
  from public.workshops w
  where w.state = new.state
    and (new.brand = 'Other' or new.brand = any (w.brands))
    and w.manager_id is distinct from new.user_id;
  return new;
end;
$$;

create trigger quote_requests_notify
  after insert on public.quote_requests
  for each row execute function public.notify_quote_requested();

create function public.notify_quote_sent()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.notify(
    r.user_id,
    'quote_new',
    w.name || case tg_op when 'INSERT' then ' sent you a quote' else ' changed its quote' end
      || ': RM ' || to_char(new.price, 'FM999,999,999'),
    r.car_name || ' · ' || new.message,
    '/quotes')
  from public.quote_requests r, public.workshops w
  where r.id = new.quote_request_id and w.id = new.workshop_id;
  return new;
end;
$$;

create trigger workshop_quotes_notify
  after insert or update of price, message on public.workshop_quotes
  for each row execute function public.notify_quote_sent();
