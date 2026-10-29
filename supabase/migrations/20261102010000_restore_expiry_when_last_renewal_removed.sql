-- Removing a car's last road tax or insurance renewal now puts the expiry date back to what it was
-- before that renewal. (Until now the date stayed at the removed renewal's date, so a renewal added
-- by mistake could not be undone.)

alter table public.garage_renewals
  add column previous_expiry date; -- filled in by the trigger below

comment on column public.garage_renewals.previous_expiry is
  'The car''s expiry date just before this renewal; restored when the last renewal is removed';

-- Remember the date each renewal replaces.
create function public.remember_previous_expiry()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  select case new.kind when 'road_tax' then c.road_tax_expiry else c.insurance_expiry end
    into new.previous_expiry
  from public.garage_cars c
  where c.id = new.garage_car_id;
  return new;
end;
$$;

create trigger garage_renewals_remember_previous_expiry
  before insert on public.garage_renewals
  for each row execute function public.remember_previous_expiry();

-- The car's date is the latest remaining renewal's expiry date, or, when the last renewal of that
-- kind has just been removed, the date from before it.
create or replace function public.sync_garage_car_expiry()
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

  if latest is null then
    if tg_op <> 'DELETE' then
      return null;
    end if;
    latest := old.previous_expiry;
  end if;

  if changed.kind = 'road_tax' then
    update public.garage_cars set road_tax_expiry = latest where id = changed.garage_car_id;
  else
    update public.garage_cars set insurance_expiry = latest where id = changed.garage_car_id;
  end if;
  return null;
end;
$$;
