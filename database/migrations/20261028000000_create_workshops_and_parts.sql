-- Creates the two tables the site reads from: workshops and parts.
-- A table is like a spreadsheet: each column is a field, each row is one workshop or part.

-- ---------- WORKSHOPS ----------
create table public.workshops (
  id            bigint generated always as identity primary key, -- unique number, filled in automatically
  name          text not null,
  area          text not null,                                   -- e.g. Cheras
  state         text not null,                                   -- e.g. Kuala Lumpur
  brands        text[] not null default '{}',                    -- a list, e.g. {Mazda,Toyota}
  specialties   text[] not null default '{}',
  rating        numeric(2, 1) check (rating between 0 and 5),    -- temporary: later calculated from real reviews
  review_count  integer not null default 0,                      -- temporary: later calculated from real reviews
  verified      boolean not null default false,
  description   text not null default '',
  created_at    timestamptz not null default now()
);

-- ---------- PARTS (half-cuts and used parts) ----------
create table public.parts (
  id          bigint generated always as identity primary key,
  title       text not null,
  chassis     text not null,                                     -- e.g. FD3S
  brand       text not null,
  engine      text not null,                                     -- e.g. 13B-REW
  grade       text not null default '',
  location    text not null,
  price       integer not null check (price >= 0),               -- whole Ringgit
  includes    text not null default '',
  created_at  timestamptz not null default now()
);

-- ---------- ACCESS RULES (Row Level Security) ----------
-- By default, once this is switched on, nobody can touch the table.
-- Then we add rules for exactly what is allowed.
alter table public.workshops enable row level security;
alter table public.parts     enable row level security;

-- Everyone (even visitors who are not logged in) may READ.
-- There is no rule for adding, changing or deleting, so the website cannot do those yet.
create policy "Anyone can read workshops" on public.workshops for select using (true);
create policy "Anyone can read parts"     on public.parts     for select using (true);
