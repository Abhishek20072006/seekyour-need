create or replace function public.maintenance_access_allowed()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select
    not coalesce(
      (select settings.maintenance_enabled
       from public.platform_settings as settings
       where settings.id = true),
      false
    )
    or (
      (select auth.uid()) is not null
      and public.is_admin()
    );
$$;

revoke all on function public.maintenance_access_allowed() from public;
grant execute on function public.maintenance_access_allowed()
  to anon, authenticated;

drop policy if exists "Maintenance mode blocks app access"
  on public.profiles;
create policy "Maintenance mode blocks app access"
  on public.profiles
  as restrictive
  for all
  to public
  using (public.maintenance_access_allowed())
  with check (public.maintenance_access_allowed());

drop policy if exists "Maintenance mode blocks app access"
  on public.service_requests;
create policy "Maintenance mode blocks app access"
  on public.service_requests
  as restrictive
  for all
  to public
  using (public.maintenance_access_allowed())
  with check (public.maintenance_access_allowed());

drop policy if exists "Maintenance mode blocks app access"
  on public.worker_reviews;
create policy "Maintenance mode blocks app access"
  on public.worker_reviews
  as restrictive
  for all
  to public
  using (public.maintenance_access_allowed())
  with check (public.maintenance_access_allowed());

drop policy if exists "Maintenance mode blocks app access"
  on public.service_reports;
create policy "Maintenance mode blocks app access"
  on public.service_reports
  as restrictive
  for all
  to public
  using (public.maintenance_access_allowed())
  with check (public.maintenance_access_allowed());

drop policy if exists "Maintenance mode blocks app access"
  on public.worker_service_reports;
create policy "Maintenance mode blocks app access"
  on public.worker_service_reports
  as restrictive
  for all
  to public
  using (public.maintenance_access_allowed())
  with check (public.maintenance_access_allowed());

drop policy if exists "Maintenance mode blocks app access"
  on public.commission_payment_settings;
create policy "Maintenance mode blocks app access"
  on public.commission_payment_settings
  as restrictive
  for all
  to public
  using (public.maintenance_access_allowed())
  with check (public.maintenance_access_allowed());

drop policy if exists "Maintenance mode blocks app storage access"
  on storage.objects;
create policy "Maintenance mode blocks app storage access"
  on storage.objects
  as restrictive
  for all
  to public
  using (
    bucket_id not in ('worker-photos', 'worker-licenses')
    or public.maintenance_access_allowed()
  )
  with check (
    bucket_id not in ('worker-photos', 'worker-licenses')
    or public.maintenance_access_allowed()
  );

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
  and profile.verification_status = 'approved'
  and public.maintenance_access_allowed();

create or replace function public.mark_service_request_paid(request_id uuid)
returns public.service_requests
language plpgsql
security definer
set search_path = ''
as $$
declare
  updated_request public.service_requests;
begin
  if not public.maintenance_access_allowed() then
    raise exception 'The platform is temporarily unavailable for maintenance.';
  end if;

  update public.service_requests as request
  set payment_status = 'Paid',
      worker_commission_amount = round(coalesce(request.estimated_price, 0) * 0.05, 2),
      commission_status = 'Pending',
      updated_at = now()
  where request.id = request_id
    and request.worker_id = (select auth.uid())
    and request.status = 'Completed'
    and request.payment_status = 'Pending'
  returning request.* into updated_request;

  if not found then
    raise exception 'Only your completed bookings with pending payment can be marked paid.';
  end if;

  return updated_request;
end;
$$;

revoke all on function public.mark_service_request_paid(uuid)
  from public, anon;
grant execute on function public.mark_service_request_paid(uuid)
  to authenticated;

create or replace function public.submit_worker_commission(
  request_id uuid,
  payment_method text,
  payment_reference text
)
returns public.service_requests
language plpgsql
security definer
set search_path = ''
as $$
declare
  updated_request public.service_requests;
begin
  if not public.maintenance_access_allowed() then
    raise exception 'The platform is temporarily unavailable for maintenance.';
  end if;

  if coalesce($2, '') not in ('UPI', 'Bank Transfer') then
    raise exception 'Choose UPI or bank transfer as the commission payment method.';
  end if;

  if coalesce(trim($3), '') = '' then
    raise exception 'Enter the UPI transaction or payment reference.';
  end if;

  update public.service_requests as request
  set commission_status = 'Submitted',
      commission_payment_method = $2,
      commission_payment_reference = trim($3),
      updated_at = now()
  where request.id = $1
    and request.worker_id = (select auth.uid())
    and request.commission_status in ('Pending', 'Rejected')
  returning request.* into updated_request;

  if not found then
    raise exception 'This commission is not awaiting payment submission.';
  end if;

  return updated_request;
end;
$$;
