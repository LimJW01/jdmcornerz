-- My garage, upgraded:
-- 1) reminder dates on each car: road tax expiry, insurance expiry and the next service
-- 2) garage_service_records: a log of services and modifications for each car

-- ---------- 1) REMINDER DATES ----------
-- Empty (null) means the owner has not set that date.
alter table public.garage_cars
  add column road_tax_expiry    date,
  add column insurance_expiry   date,
  add column next_service_date  date,
  add column updated_at         timestamptz not null default now();

create trigger garage_cars_set_updated_at
  before update on public.garage_cars
  for each row execute function public.set_updated_at();

-- Owners may change their car's name, note and reminder dates (nothing else).
create policy "Users can update their own cars"
  on public.garage_cars for update
  to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

revoke update on public.garage_cars from anon, authenticated;
grant update (name, note, road_tax_expiry, insurance_expiry, next_service_date)
  on public.garage_cars to authenticated;

-- ---------- 2) SERVICE RECORDS ----------
create table public.garage_service_records (
  id             bigint generated always as identity primary key,
  garage_car_id  bigint not null references public.garage_cars (id) on delete cascade,
  user_id        uuid   not null default auth.uid() references auth.users (id) on delete cascade, -- the owner
  service_date   date   not null,
  description    text   not null check (char_length(description) between 2 and 300), -- e.g. Oil change, new spark plugs
  mileage_km     integer check (mileage_km between 0 and 2000000),                    -- optional
  cost           integer check (cost between 0 and 10000000),                          -- optional, whole Ringgit
  workshop_name  text   not null default '' check (char_length(workshop_name) <= 80), -- optional
  created_at     timestamptz not null default now()
);

create index garage_service_records_garage_car_id_idx
  on public.garage_service_records (garage_car_id, service_date desc);

alter table public.garage_service_records enable row level security;

-- Each owner sees, adds and removes only their OWN records, and only for their own cars.
create policy "Users can read their own service records"
  on public.garage_service_records for select
  using (auth.uid() = user_id);

create policy "Users can add service records to their own cars"
  on public.garage_service_records for insert
  to authenticated
  with check (
    auth.uid() = user_id
    and exists (select 1 from public.garage_cars c where c.id = garage_car_id and c.user_id = auth.uid())
  );

create policy "Users can remove their own service records"
  on public.garage_service_records for delete
  to authenticated
  using (auth.uid() = user_id);
