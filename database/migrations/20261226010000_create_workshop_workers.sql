-- Lets the people who work at a workshop see its bookings with their own login.
--
-- workshop_workers  who works at which workshop (one workshop per person)
-- workshop_invites  links the workshop's manager sends to a new worker: used once, valid for 7 days
--
-- Workers only look: they can read the workshop's bookings, but answering them, editing the page
-- and inviting others stay with the manager (workshops.manager_id).

-- ---------- 1) WORKERS ----------
create table public.workshop_workers (
  id           bigint generated always as identity primary key,
  workshop_id  bigint not null references public.workshops (id) on delete cascade,
  user_id      uuid   not null unique references auth.users (id) on delete cascade, -- one workshop per person
  worker_name  text   not null,                                                      -- their name when they joined
  created_at   timestamptz not null default now()
);

create index workshop_workers_workshop_id_idx on public.workshop_workers (workshop_id);

comment on table public.workshop_workers is
  'Who works at which workshop. Workers can read its bookings, nothing else. Added by join_workshop.';

alter table public.workshop_workers enable row level security;

create policy "Workers and their manager can read who works there"
  on public.workshop_workers for select
  to authenticated
  using (
    auth.uid() = user_id
    or exists (select 1 from public.workshops w where w.id = workshop_id and w.manager_id = auth.uid())
  );

create policy "Workers can leave and managers can remove them"
  on public.workshop_workers for delete
  to authenticated
  using (
    auth.uid() = user_id
    or exists (select 1 from public.workshops w where w.id = workshop_id and w.manager_id = auth.uid())
  );

-- Nobody adds a worker directly: join_workshop below does it, with an invite.
revoke all on public.workshop_workers from anon, authenticated;
grant select, delete on public.workshop_workers to authenticated;


-- ---------- 2) INVITES ----------
create table public.workshop_invites (
  id           bigint generated always as identity primary key,
  workshop_id  bigint not null references public.workshops (id) on delete cascade,
  code         uuid   not null unique default gen_random_uuid(), -- the secret part of the link
  expires_at   timestamptz not null default now() + interval '7 days',
  created_at   timestamptz not null default now()
);

create index workshop_invites_workshop_id_idx on public.workshop_invites (workshop_id);

comment on table public.workshop_invites is
  'Open invite links for workshop workers. Removed when used, cancelled or (at the next join) expired.';

alter table public.workshop_invites enable row level security;

create policy "Managers can read the invites of their workshop"
  on public.workshop_invites for select
  to authenticated
  using (exists (select 1 from public.workshops w where w.id = workshop_id and w.manager_id = auth.uid()));

create policy "Managers can invite workers to their workshop"
  on public.workshop_invites for insert
  to authenticated
  with check (exists (select 1 from public.workshops w where w.id = workshop_id and w.manager_id = auth.uid()));

create policy "Managers can cancel the invites of their workshop"
  on public.workshop_invites for delete
  to authenticated
  using (exists (select 1 from public.workshops w where w.id = workshop_id and w.manager_id = auth.uid()));

-- The code and the 7 days always come from the database.
revoke all on public.workshop_invites from anon, authenticated;
grant select, delete on public.workshop_invites to authenticated;
grant insert (workshop_id) on public.workshop_invites to authenticated;


-- ---------- 3) JOINING ----------
-- The name of the workshop an invite is for, shown before joining. Nothing when it is not valid.
create function public.invited_workshop_name(invite_code uuid)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select w.name
  from public.workshop_invites i
  join public.workshops w on w.id = i.workshop_id
  where i.code = invite_code and i.expires_at > now();
$$;

create function public.join_workshop(invite_code uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  invited_to bigint;
begin
  if auth.uid() is null then
    raise exception 'You need to be logged in to join a workshop';
  end if;
  if exists (select 1 from public.profiles p where p.id = auth.uid() and p.role in ('workshop', 'dealer', 'service'))
     or exists (select 1 from public.workshops w where w.manager_id = auth.uid()) then
    raise exception 'This account runs a business, so it cannot join as a worker. Use a personal account';
  end if;
  if exists (select 1 from public.workshop_workers k where k.user_id = auth.uid()) then
    raise exception 'You already work at a workshop. Leave it on your dashboard first';
  end if;

  -- Taking the invite away is what makes it work only once.
  delete from public.workshop_invites i
  where i.code = invite_code and i.expires_at > now()
  returning i.workshop_id into invited_to;
  if invited_to is null then
    raise exception 'This invite has expired or was already used. Ask the workshop for a new one';
  end if;

  insert into public.workshop_workers (workshop_id, user_id, worker_name)
  select invited_to, p.id, coalesce(nullif(trim(p.display_name), ''), 'No name yet')
  from public.profiles p
  where p.id = auth.uid();

  delete from public.workshop_invites i where i.expires_at <= now();
end;
$$;

revoke execute on function public.invited_workshop_name(uuid) from public, anon;
revoke execute on function public.join_workshop(uuid) from public, anon;
grant execute on function public.invited_workshop_name(uuid) to authenticated;
grant execute on function public.join_workshop(uuid) to authenticated;


-- ---------- 4) WORKERS CAN READ THE BOOKINGS ----------
-- Only reading: the rules for changing a booking still name the customer and the manager.
create policy "Workers can read the bookings of their workshop"
  on public.bookings for select
  to authenticated
  using (
    exists (
      select 1 from public.workshop_workers k
      where k.workshop_id = bookings.workshop_id and k.user_id = auth.uid()
    )
  );
