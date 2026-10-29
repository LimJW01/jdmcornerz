-- Lets workshops and dealers join by themselves, and adds an admin who approves them.
--
-- 1) A new account type, "admin" (that is you). Make yourself admin once, in the SQL editor:
--      update public.profiles set role = 'admin' where id = '<your user id>';
-- 2) business_applications: a car owner asks to become a workshop or a dealer.
-- 3) Two actions only an admin can run: approve (gives the role, and for a workshop also creates
--    its workshop page) and reject (with a note explaining why).
-- 4) Admins can read scam reports and remove reported listings.

-- ---------- 1) ADMIN ACCOUNT TYPE ----------
alter table public.profiles drop constraint profiles_role_check;
alter table public.profiles
  add constraint profiles_role_check check (role in ('owner', 'workshop', 'dealer', 'admin'));

-- True when the logged-in person is an admin. Used by the access rules below.
-- "security definer" lets it read profiles, which users normally can only read for themselves.
create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- ---------- 2) BUSINESS APPLICATIONS ----------
create table public.business_applications (
  id             bigint generated always as identity primary key,
  user_id        uuid not null default auth.uid() references auth.users (id) on delete cascade, -- the applicant
  business_type  text not null check (business_type in ('workshop', 'dealer')),
  business_name  text not null check (char_length(business_name) between 2 and 80),
  ssm_number     text not null check (char_length(ssm_number) between 5 and 20), -- SSM business registration
  contact_phone  text not null check (char_length(contact_phone) between 7 and 20),
  area           text not null check (char_length(area) between 2 and 60),       -- e.g. Cheras
  state          text not null check (char_length(state) between 1 and 40),
  brands         text[] not null default '{}',                                     -- workshops only
  specialties    text[] not null default '{}',                                     -- workshops only
  description    text not null default '' check (char_length(description) <= 1000),
  status         text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  admin_note     text not null default '' check (char_length(admin_note) <= 500),  -- e.g. why it was rejected
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

-- One open application per person at a time.
create unique index business_applications_one_pending_idx
  on public.business_applications (user_id) where status = 'pending';

create trigger business_applications_set_updated_at
  before update on public.business_applications
  for each row execute function public.set_updated_at();

alter table public.business_applications enable row level security;

-- READ: applicants see their own applications, admins see all.
create policy "Applicants and admins can read applications"
  on public.business_applications for select
  using (auth.uid() = user_id or public.is_admin());

-- CREATE: a logged-in user applies as themselves. Status and admin note start empty.
create policy "Users can apply for themselves"
  on public.business_applications for insert
  to authenticated
  with check (auth.uid() = user_id and status = 'pending' and admin_note = '');
-- No update or delete rules: only the two admin actions below can change an application.

-- ---------- 3) ADMIN ACTIONS ----------
-- Approve: the applicant becomes a workshop or dealer. A workshop also gets its own workshop page,
-- managed by the applicant and marked "verified" (an admin has checked the SSM number).
create function public.approve_business_application(application_id bigint)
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
    insert into public.workshops (name, area, state, brands, specialties, description, verified, manager_id)
    values (application.business_name, application.area, application.state, application.brands,
            application.specialties, application.description, true, application.user_id);
  end if;

  update public.business_applications set status = 'approved' where id = application_id;
end;
$$;

-- Reject: the application is closed with a note, which the applicant can read.
create function public.reject_business_application(application_id bigint, note text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Only an admin can reject applications';
  end if;

  update public.business_applications
     set status = 'rejected', admin_note = left(coalesce(note, ''), 500)
   where id = application_id and status = 'pending';
  if not found then
    raise exception 'This application is not waiting for a decision';
  end if;
end;
$$;

-- Only logged-in users may call the admin actions (each one checks is_admin itself).
revoke execute on function public.approve_business_application(bigint) from public, anon;
revoke execute on function public.reject_business_application(bigint, text) from public, anon;
grant execute on function public.approve_business_application(bigint) to authenticated;
grant execute on function public.reject_business_application(bigint, text) to authenticated;

-- ---------- 4) ADMINS HANDLE SCAM REPORTS ----------
create policy "Admins can read reports"
  on public.car_listing_reports for select
  using (public.is_admin());

create policy "Admins can dismiss reports"
  on public.car_listing_reports for delete
  using (public.is_admin());

-- Admins can see every car listing (also sold or expired ones that were reported) and remove it.
create policy "Admins can read all car listings"
  on public.car_listings for select
  using (public.is_admin());

create policy "Admins can delete car listings"
  on public.car_listings for delete
  using (public.is_admin());

create policy "Admins can delete car photos"
  on storage.objects for delete
  using (bucket_id = 'car-photos' and public.is_admin());
