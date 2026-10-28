-- Adds user profiles and a private garage for each logged-in user.
-- Supabase already stores emails and passwords safely in its own "auth.users" table.
-- We add a "profiles" table next to it for our own information (name, role).

-- ---------- PROFILES ----------
create table public.profiles (
  id            uuid primary key references auth.users (id) on delete cascade, -- same id as the login account
  display_name  text not null default '',
  role          text not null default 'owner' check (role in ('owner', 'workshop', 'dealer')),
  created_at    timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- A user may read and edit only their OWN profile row.
create policy "Users can read their own profile"
  on public.profiles for select using (auth.uid() = id);
create policy "Users can update their own profile"
  on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

-- Important: users may change their name, but NOT their role.
-- Otherwise anyone could make themselves a "workshop". Roles are granted by us, in the dashboard.
revoke update on public.profiles from anon, authenticated;
grant update (display_name) on public.profiles to authenticated;

-- Automatically create a profile whenever someone signs up.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'display_name', ''));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- GARAGE ----------
create table public.garage_cars (
  id          bigint generated always as identity primary key,
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade, -- the owner
  name        text not null check (char_length(name) between 1 and 100),
  note        text not null default '' check (char_length(note) <= 300),
  created_at  timestamptz not null default now()
);

create index garage_cars_user_id_idx on public.garage_cars (user_id);

alter table public.garage_cars enable row level security;

-- Each person can see, add and remove only THEIR OWN cars.
create policy "Users can read their own cars"
  on public.garage_cars for select using (auth.uid() = user_id);
create policy "Users can add cars to their own garage"
  on public.garage_cars for insert with check (auth.uid() = user_id);
create policy "Users can remove their own cars"
  on public.garage_cars for delete using (auth.uid() = user_id);
