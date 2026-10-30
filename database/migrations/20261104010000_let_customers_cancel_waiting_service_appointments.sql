-- A customer can now cancel a service appointment that is still waiting for the vendor at any time.
-- Before, cancelling was only possible before the appointment time, so an "as soon as possible" tow
-- (booked for right now) could not be cancelled even if the car started again. Once the vendor has
-- confirmed, cancelling is still only possible before the appointment time.
create or replace function public.enforce_service_appointment_update()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  is_customer boolean := old.user_id = auth.uid();
  is_vendor boolean := public.can_manage_service_vendor(old.service_vendor_id);
begin
  new.updated_at := now();

  -- Changes made in the Supabase dashboard (no logged-in user) are always allowed.
  if auth.uid() is null then
    return new;
  end if;

  if not is_vendor and new.vendor_note is distinct from old.vendor_note then
    raise exception 'Only the vendor can write the vendor''s note';
  end if;

  if is_vendor and old.status = 'pending' and new.status in ('confirmed', 'declined') then
    return new;
  end if;
  if is_vendor and old.status = 'confirmed' and new.status = 'completed' then
    return new;
  end if;
  if is_customer and new.status = 'cancelled'
     and (old.status = 'pending' or (old.status = 'confirmed' and old.appointment_at > now())) then
    return new;
  end if;

  raise exception 'This appointment change is not allowed';
end;
$$;
