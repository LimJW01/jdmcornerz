-- Car meets & events: anyone logged in can post a JDM meet, touge run, track day or car show,
-- and others can tap "I'm going".
--
-- car_meets            one row per event
-- car_meet_attendees   one row per person going to an event (only the count is shown on the site)

-- ---------- CAR MEETS ----------
create table public.car_meets (
  id             bigint generated always as identity primary key,
  user_id        uuid not null default auth.uid() references auth.users (id) on delete cascade, -- the organiser
  organiser_name text not null check (char_length(organiser_name) between 1 and 60),
  meet_type      text not null check (meet_type in ('car_meet', 'touge_run', 'track_day', 'car_show')),
  title          text not null check (char_length(title) between 3 and 100),
  starts_at      timestamptz not null,
  venue          text not null check (char_length(venue) between 2 and 120),  -- e.g. Petronas Genting Highlands
  area           text not null check (char_length(area) between 2 and 60),    -- e.g. Genting
  state          text not null check (char_length(state) between 1 and 40),
  description    text not null default '' check (char_length(description) <= 2000),
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create index car_meets_starts_at_idx on public.car_meets (starts_at);

create trigger car_meets_set_updated_at
  before update on public.car_meets
  for each row execute function public.set_updated_at();

alter table public.car_meets enable row level security;

-- READ: everyone. CREATE: a logged-in user posts as themselves.
create policy "Anyone can read car meets"
  on public.car_meets for select using (true);

create policy "Users can post their own car meets"
  on public.car_meets for insert
  to authenticated
  with check (auth.uid() = user_id);

-- CHANGE: the organiser. DELETE: the organiser or an admin (e.g. a fake or unsafe event).
create policy "Organisers can update their own car meets"
  on public.car_meets for update
  to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Organisers and admins can delete car meets"
  on public.car_meets for delete
  to authenticated
  using (auth.uid() = user_id or public.is_admin());

-- ---------- WHO IS GOING ----------
create table public.car_meet_attendees (
  car_meet_id  bigint not null references public.car_meets (id) on delete cascade,
  user_id      uuid   not null default auth.uid() references auth.users (id) on delete cascade,
  created_at   timestamptz not null default now(),
  primary key (car_meet_id, user_id) -- a person can only say "I'm going" once per meet
);

alter table public.car_meet_attendees enable row level security;

-- READ: everyone (the site only shows how many are going, never who).
-- JOIN / LEAVE: only for yourself.
create policy "Anyone can read car meet attendees"
  on public.car_meet_attendees for select using (true);

create policy "Users can join car meets themselves"
  on public.car_meet_attendees for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can leave car meets themselves"
  on public.car_meet_attendees for delete
  to authenticated
  using (auth.uid() = user_id);
