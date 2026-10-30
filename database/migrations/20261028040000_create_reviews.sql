-- Adds verified workshop reviews.
-- "Verified" means: you can only review a workshop after a booking with it was marked Completed,
-- and each booking can be reviewed once.

create table public.reviews (
  id             bigint generated always as identity primary key,
  booking_id     bigint not null unique references public.bookings (id) on delete cascade, -- one review per booking
  workshop_id    bigint not null references public.workshops (id) on delete cascade,       -- filled in by the trigger
  user_id        uuid   not null default auth.uid() references auth.users (id) on delete cascade,
  reviewer_name  text   not null,                                                          -- filled in by the trigger
  rating         smallint not null check (rating between 1 and 5),
  comment        text not null default '' check (char_length(comment) <= 1000),
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create index reviews_workshop_id_idx on public.reviews (workshop_id);
create index reviews_user_id_idx     on public.reviews (user_id);

alter table public.reviews enable row level security;

-- Everyone can read reviews. Only the author can write, change or delete their own.
create policy "Anyone can read reviews"
  on public.reviews for select using (true);
create policy "Users can write their own reviews"
  on public.reviews for insert to authenticated with check (auth.uid() = user_id);
create policy "Users can change their own reviews"
  on public.reviews for update to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users can delete their own reviews"
  on public.reviews for delete to authenticated using (auth.uid() = user_id);

-- After posting, only the stars and the comment can be changed.
revoke update on public.reviews from anon, authenticated;
grant update (rating, comment) on public.reviews to authenticated;

-- ---------- THE "VERIFIED" CHECK ----------
-- Runs before a review is saved. It looks up the booking and refuses unless it belongs to the
-- person writing, is Completed, and is not for a workshop they manage themselves.
-- It also copies the workshop and the customer's name from the booking, so they cannot be faked.
create function public.set_review_details()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  booking record;
begin
  select b.workshop_id, b.customer_name, w.owner_id
    into booking
    from public.bookings b
    join public.workshops w on w.id = b.workshop_id
   where b.id = new.booking_id
     and b.user_id = auth.uid()
     and b.status = 'completed';

  if not found then
    raise exception 'You can only review a workshop after a completed booking';
  end if;
  if booking.owner_id = auth.uid() then
    raise exception 'You cannot review your own workshop';
  end if;

  new.workshop_id := booking.workshop_id;
  new.reviewer_name := booking.customer_name;
  return new;
end;
$$;

create trigger reviews_set_details
  before insert on public.reviews
  for each row execute function public.set_review_details();

create function public.touch_review()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger reviews_touch
  before update on public.reviews
  for each row execute function public.touch_review();

-- ---------- AUTOMATIC RATING ----------
-- Whenever a review is added, changed or deleted, recalculate the workshop's average rating and
-- review count. This replaces the made-up numbers from the sample data for that workshop.
-- "security definer" lets it update the workshop even though users themselves cannot.
create function public.refresh_workshop_rating()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_id bigint := coalesce(new.workshop_id, old.workshop_id);
begin
  update public.workshops w
     set rating = (select round(avg(r.rating), 1) from public.reviews r where r.workshop_id = target_id),
         review_count = (select count(*) from public.reviews r where r.workshop_id = target_id)
   where w.id = target_id;
  return null;
end;
$$;

create trigger reviews_refresh_rating
  after insert or update or delete on public.reviews
  for each row execute function public.refresh_workshop_rating();
