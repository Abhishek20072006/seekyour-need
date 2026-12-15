alter table public.profiles
  add column if not exists worker_license_path text;

insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'worker-licenses',
  'worker-licenses',
  false,
  10485760,
  array['application/pdf', 'image/jpeg', 'image/png']
)
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Workers can upload their own licenses" on storage.objects;
create policy "Workers can upload their own licenses"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'worker-licenses'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and exists (
      select 1
      from public.profiles as worker
      where worker.id = (select auth.uid())
        and worker.role = 'worker'
    )
  );

drop policy if exists "Admins can view worker licenses" on storage.objects;
create policy "Admins can view worker licenses"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'worker-licenses'
    and public.is_admin()
  );

create table if not exists public.service_reports (
  id uuid primary key default gen_random_uuid(),
  service_request_id uuid not null unique
    references public.service_requests(id) on delete cascade,
  customer_id uuid not null
    references public.profiles(id) on delete cascade,
  reason text not null check (
    reason in (
      'Safety concern',
      'Service quality',
      'Payment issue',
      'Worker conduct',
      'Other'
    )
  ),
  description varchar(1000) not null,
  status text not null default 'open'
    check (status in ('open', 'reviewed', 'resolved')),
  created_at timestamptz not null default now()
);

create index if not exists service_reports_created_at_idx
  on public.service_reports(created_at desc);

alter table public.service_reports enable row level security;

drop policy if exists "Customers can submit reports for own requests" on public.service_reports;
create policy "Customers can submit reports for own requests"
  on public.service_reports
  for insert
  to authenticated
  with check (
    customer_id = (select auth.uid())
    and exists (
      select 1
      from public.service_requests as request
      where request.id = service_reports.service_request_id
        and request.customer_id = (select auth.uid())
    )
  );

drop policy if exists "Customers can read own reports" on public.service_reports;
create policy "Customers can read own reports"
  on public.service_reports
  for select
  to authenticated
  using (customer_id = (select auth.uid()));

drop policy if exists "Admins can read all reports" on public.service_reports;
create policy "Admins can read all reports"
  on public.service_reports
  for select
  to authenticated
  using (public.is_admin());

drop policy if exists "Admins can update reports" on public.service_reports;
create policy "Admins can update reports"
  on public.service_reports
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

revoke all on public.service_reports from anon, authenticated;
grant select, insert, update on public.service_reports to authenticated;
