alter table public.profiles
  add column if not exists working_days text[] not null default '{}',
  add column if not exists working_hours text not null default '',
  add column if not exists working_locations text[] not null default '{}',
  add column if not exists photo_url text;

alter table public.profiles enable row level security;

-- Every signed-in user may read and update only their own profile.
drop policy if exists "Users can read own profile" on public.profiles;
create policy "Users can read own profile"
  on public.profiles
  for select
  to authenticated
  using (id = (select auth.uid()));

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles
  for insert
  to authenticated
  with check (id = (select auth.uid()));

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles
  for update
  to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

alter table public.service_requests enable row level security;

-- Customers can create, read, and cancel only their own requests.
drop policy if exists "Customers can create service requests" on public.service_requests;
create policy "Customers can create service requests"
  on public.service_requests
  for insert
  to authenticated
  with check (customer_id = (select auth.uid()));

drop policy if exists "Customers can read own service requests" on public.service_requests;
create policy "Customers can read own service requests"
  on public.service_requests
  for select
  to authenticated
  using (customer_id = (select auth.uid()));

drop policy if exists "Customers can update own service requests" on public.service_requests;
create policy "Customers can update own service requests"
  on public.service_requests
  for update
  to authenticated
  using (customer_id = (select auth.uid()))
  with check (customer_id = (select auth.uid()));

-- Assigned workers can read and update their own bookings.
drop policy if exists "Workers can read assigned service requests" on public.service_requests;
create policy "Workers can read assigned service requests"
  on public.service_requests
  for select
  to authenticated
  using (worker_id = (select auth.uid()));

drop policy if exists "Workers can update assigned service requests" on public.service_requests;
create policy "Workers can update assigned service requests"
  on public.service_requests
  for update
  to authenticated
  using (worker_id = (select auth.uid()))
  with check (worker_id = (select auth.uid()));

grant select, insert, update on public.profiles to authenticated;
grant select, insert, update on public.service_requests to authenticated;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

drop policy if exists "Admins can read profiles" on public.profiles;
create policy "Admins can read profiles"
  on public.profiles
  for select
  to authenticated
  using (public.is_admin());

drop policy if exists "Admins can read all service requests" on public.service_requests;
create policy "Admins can read all service requests"
  on public.service_requests
  for select
  to authenticated
  using (public.is_admin());

create table if not exists public.worker_reviews (
  id uuid primary key default gen_random_uuid(),
  service_request_id uuid not null unique
    references public.service_requests(id) on delete cascade,
  worker_id uuid not null references public.profiles(id) on delete cascade,
  customer_id uuid not null references public.profiles(id) on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  comment varchar(1000),
  created_at timestamptz not null default now()
);

create index if not exists worker_reviews_worker_id_created_at_idx
  on public.worker_reviews(worker_id, created_at desc);

alter table public.worker_reviews enable row level security;

drop policy if exists "Anyone can read worker reviews" on public.worker_reviews;
create policy "Anyone can read worker reviews"
  on public.worker_reviews
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Customers can review completed bookings" on public.worker_reviews;
create policy "Customers can review completed bookings"
  on public.worker_reviews
  for insert
  to authenticated
  with check (
    worker_reviews.customer_id = (select auth.uid())
    and exists (
      select 1
      from public.service_requests as request
      where request.id = worker_reviews.service_request_id
        and request.customer_id = (select auth.uid())
        and request.worker_id = worker_reviews.worker_id
        and request.status = 'Completed'
    )
  );

revoke all on public.worker_reviews from anon, authenticated;
grant select (id, worker_id, rating, comment, created_at)
  on public.worker_reviews to anon;
grant select (id, service_request_id, worker_id, rating, comment, created_at)
  on public.worker_reviews to authenticated;
grant insert (service_request_id, worker_id, customer_id, rating, comment)
  on public.worker_reviews to authenticated;

create or replace view public.public_worker_profile_details as
select
  profile.id,
  profile.full_name,
  profile.phone,
  profile.profession,
  profile.category,
  profile.location,
  profile.experience,
  profile.price,
  profile.description,
  profile.skills,
  profile.service_cities,
  profile.service_localities,
  profile.working_days,
  profile.working_hours,
  profile.working_locations,
  profile.photo_url,
  profile.available,
  profile.verification_status,
  profile.created_at,
  profile.updated_at
from public.profiles as profile
where profile.role = 'worker'
  and profile.verification_status = 'approved';

grant select on public.public_worker_profile_details to anon, authenticated;

insert into storage.buckets (id, name, public)
values ('worker-photos', 'worker-photos', true)
on conflict (id) do update set public = excluded.public;

drop policy if exists "Anyone can view worker photos" on storage.objects;
create policy "Anyone can view worker photos"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'worker-photos');

drop policy if exists "Workers can upload their own photo" on storage.objects;
create policy "Workers can upload their own photo"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'worker-photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "Workers can update their own photo" on storage.objects;
create policy "Workers can update their own photo"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'worker-photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'worker-photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create or replace function public.admin_mark_service_request_paid(request_id uuid)
returns public.service_requests
language plpgsql
security definer
set search_path = ''
as $$
declare
  updated_request public.service_requests;
begin
  if not public.is_admin() then
    raise exception 'Only an administrator can record an offline payment.';
  end if;

  update public.service_requests as request
  set payment_status = 'Paid',
      updated_at = now()
  where request.id = $1
    and request.status = 'Completed'
    and request.payment_status = 'Pending'
  returning request.* into updated_request;

  if not found then
    raise exception 'Only completed bookings with pending payment can be marked paid.';
  end if;

  return updated_request;
end;
$$;

revoke all on function public.admin_mark_service_request_paid(uuid) from public, anon;
grant execute on function public.admin_mark_service_request_paid(uuid) to authenticated;
