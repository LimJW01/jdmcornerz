-- Road tax and insurance renewals for cars in My garage.
--
-- Renewing happens outside JDM Cornerz (JPJ, MyEG, Pos Malaysia, the insurer), so the owner records
-- each renewal here: when they renewed, the new expiry date, and optionally the cost and where.
-- The car's road_tax_expiry / insurance_expiry then always equal the latest renewal's expiry date,
-- kept in step by the trigger below, so reminders and the notification bell update by themselves.

-- ---------- TABLE ----------
create table public.garage_renewals (
  id             bigint generated always as identity primary key,
  garage_car_id  bigint not null references public.garage_cars (id) on delete cascade,
  user_id        uuid   not null default auth.uid() references auth.users (id) on delete cascade, -- the owner
  kind           text   not null check (kind in ('road_tax', 'insurance')),
  renewed_on     date   not null,
  valid_until    date   not null,                                                 -- the new expiry date
  cost           integer check (cost between 0 and 100000),                       -- optional, whole Ringgit
  provider       text   not null default '' check (char_length(provider) <= 60),  -- e.g. MyEG, Allianz
  created_at     timestamptz not null default now(),
  check (valid_until > renewed_on)
);

create index garage_renewals_garage_car_id_idx
  on public.garage_renewals (garage_car_id, kind, valid_until desc);
create index garage_renewals_user_id_idx on public.garage_renewals (user_id);

comment on table public.garage_renewals is
  'Road tax and insurance renewals recorded by car owners. The latest one sets the car''s expiry date.';
comment on column public.garage_renewals.valid_until is 'The new expiry date after this renewal';
comment on column public.garage_renewals.provider is 'Where it was renewed or who insures the car, e.g. MyEG';

alter table public.garage_renewals enable row level security;

-- Each owner sees, adds and removes only their own renewals, and only for their own cars.
create policy "Users can read their own renewals"
  on public.garage_renewals for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Users can add renewals to their own cars"
  on public.garage_renewals for insert
  to authenticated
  with check (
    auth.uid() = user_id
    and exists (select 1 from public.garage_cars c where c.id = garage_car_id and c.user_id = auth.uid())
  );

create policy "Users can remove their own renewals"
  on public.garage_renewals for delete
  to authenticated
  using (auth.uid() = user_id);

-- A renewal is a record of what happened: it is added or removed, never changed.
revoke update on public.garage_renewals from anon, authenticated;

-- ---------- KEEP THE CAR'S EXPIRY DATE IN STEP ----------
-- After a renewal is added or removed, the car's date becomes the latest remaining renewal's
-- expiry date. When the last renewal of a kind is removed, the car's date is left as it was.
create function public.sync_garage_car_expiry()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  changed public.garage_renewals := coalesce(new, old);
  latest date;
begin
  select max(r.valid_until) into latest
  from public.garage_renewals r
  where r.garage_car_id = changed.garage_car_id and r.kind = changed.kind;

  if latest is not null then
    if changed.kind = 'road_tax' then
      update public.garage_cars set road_tax_expiry = latest where id = changed.garage_car_id;
    else
      update public.garage_cars set insurance_expiry = latest where id = changed.garage_car_id;
    end if;
  end if;
  return null;
end;
$$;

create trigger garage_renewals_sync_car_expiry
  after insert or delete on public.garage_renewals
  for each row execute function public.sync_garage_car_expiry();
