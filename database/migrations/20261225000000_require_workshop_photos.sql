-- Every workshop shows its shopfront: a photo of the front of the shop with its signboard.
--   1) It is asked for when applying, so the admin can compare the signboard with the business name.
--   2) Approving puts it on the workshop's page. The workshop can change its photos, but not remove
--      them all.
-- Workshops and applications from before this have no photo yet; they are asked for one the next
-- time they edit their page.

-- ---------- PHOTO STORAGE ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('workshop-photos', 'workshop-photos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "Users can upload workshop photos to their own folder"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'workshop-photos' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "Owners and admins can list workshop photo files"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'workshop-photos'
    and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin())
  );

create policy "Users can delete workshop photos in their own folder"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'workshop-photos' and (storage.foldername(name))[1] = auth.uid()::text);

-- ---------- APPLICATIONS ----------
alter table public.business_applications
  add column photo_paths text[] not null default '{}' check (cardinality(photo_paths) <= 8);
comment on column public.business_applications.photo_paths is
  'Workshops only: photos in the "workshop-photos" bucket, the shopfront with its signboard first';

create function public.require_application_photo()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.business_type = 'workshop' and cardinality(new.photo_paths) = 0 then
    raise exception 'A workshop needs a photo of its shopfront';
  end if;
  return new;
end;
$$;

create trigger business_applications_require_photo
  before insert on public.business_applications
  for each row execute function public.require_application_photo();

-- the same rule as for listings: only photos from the applicant's own folder
create trigger business_applications_check_photo_paths
  before insert on public.business_applications
  for each row execute function public.check_photo_paths();

-- ---------- WORKSHOPS ----------
alter table public.workshops
  add column photo_paths text[] not null default '{}' check (cardinality(photo_paths) <= 8);
comment on column public.workshops.photo_paths is
  'Photos in the "workshop-photos" bucket, the shopfront with its signboard first';
grant update (photo_paths) on public.workshops to authenticated;

create function public.check_workshop_photos()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  -- Changes made by us in the Supabase dashboard have no logged-in user and are always allowed.
  if auth.uid() is null then
    return new;
  end if;
  if cardinality(new.photo_paths) = 0 then
    raise exception 'A workshop needs a photo of its shopfront';
  end if;
  if exists (
    select 1 from unnest(new.photo_paths) as path where path not like new.manager_id || '/%'
  ) then
    raise exception 'A workshop can only show photos its manager uploaded';
  end if;
  return new;
end;
$$;

create trigger workshops_check_photos
  before update of photo_paths on public.workshops
  for each row execute function public.check_workshop_photos();

-- ---------- APPROVING ----------
-- As before, and the photos go along to the workshop's page.
create or replace function public.approve_business_application(application_id bigint)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  application public.business_applications;
begin
  if not public.is_admin() then
    raise exception 'Only an admin can approve applications';
  end if;

  select * into application
    from public.business_applications
   where id = application_id and status = 'pending';
  if not found then
    raise exception 'This application is not waiting for a decision';
  end if;

  -- An admin who applies (for testing) keeps the admin role.
  update public.profiles
     set role = application.business_type
   where id = application.user_id and role <> 'admin';

  if application.business_type = 'workshop' then
    insert into public.workshops
      (name, area, state, brands, specialties, description, photo_paths, verified, manager_id)
    values (application.business_name, application.area, application.state, application.brands,
            application.specialties, application.description, application.photo_paths, true,
            application.user_id);
  elsif application.business_type = 'service' then
    -- The price starts at 0 ("ask for a price") until the business sets it.
    insert into public.service_vendors
      (category, name, area, state, description, contact_phone, price_from, verified, manager_id)
    values (application.service_category, application.business_name, application.area,
            application.state, application.description, application.contact_phone, 0, true,
            application.user_id);
  end if;

  update public.business_applications set status = 'approved' where id = application_id;
end;
$$;
