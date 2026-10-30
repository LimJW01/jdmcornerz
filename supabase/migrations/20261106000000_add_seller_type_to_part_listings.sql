-- Every part listing now says who is selling it: a private seller, a workshop or a dealer
-- (or "sample" for the made-up parts that have no seller). The database works it out from the
-- seller's account type, so nobody can claim to be a dealer, and it follows them when an admin
-- approves their business later.

alter table public.part_listings
  add column seller_type text not null default 'individual'
    check (seller_type in ('individual', 'workshop', 'dealer', 'sample'));

comment on column public.part_listings.seller_type is
  'Who sells it, from the seller''s account type: individual, workshop, dealer, or sample (no seller)';

-- The seller type for an account: workshop and dealer accounts keep theirs, everyone else
-- (car owners and admins) sells as a private seller.
create function public.seller_type_of(account uuid)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select case
    when account is null then 'sample'
    else coalesce(
      (select case p.role when 'workshop' then 'workshop' when 'dealer' then 'dealer' else 'individual' end
       from public.profiles p where p.id = account),
      'individual')
  end;
$$;

-- Set on every new or changed part listing; the website cannot choose it.
create function public.set_part_seller_type()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  new.seller_type := public.seller_type_of(new.user_id);
  return new;
end;
$$;

create trigger part_listings_set_seller_type
  before insert or update on public.part_listings
  for each row execute function public.set_part_seller_type();

-- When an account type changes (e.g. a business is approved), their part listings follow.
create function public.sync_part_seller_type()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.role is distinct from old.role then
    update public.part_listings
    set seller_type = public.seller_type_of(new.id)
    where user_id = new.id;
  end if;
  return new;
end;
$$;

create trigger profiles_sync_part_seller_type
  after update of role on public.profiles
  for each row execute function public.sync_part_seller_type();

-- The parts already listed.
update public.part_listings set seller_type = public.seller_type_of(user_id);
