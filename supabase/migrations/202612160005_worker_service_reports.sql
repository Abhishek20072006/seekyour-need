create table if not exists public.worker_service_reports (
  id uuid primary key default gen_random_uuid(),
  service_request_id uuid not null
    references public.service_requests(id) on delete cascade,
  worker_id uuid not null
    references public.profiles(id) on delete cascade,
  reason text not null check (
    reason in (
      'Payment issue',
      'Customer conduct',
      'Safety concern',
      'Service quality',
      'Other'
    )
  ),
  description varchar(1000) not null,
  status text not null default 'open'
    check (status in ('open', 'reviewed', 'resolved')),
  created_at timestamptz not null default now(),
  unique (service_request_id, worker_id)
);

create index if not exists worker_service_reports_created_at_idx
  on public.worker_service_reports(created_at desc);

alter table public.worker_service_reports enable row level security;

drop policy if exists "Workers can submit reports for assigned requests"
  on public.worker_service_reports;
create policy "Workers can submit reports for assigned requests"
  on public.worker_service_reports
  for insert
  to authenticated
  with check (
    worker_id = (select auth.uid())
    and exists (
      select 1
      from public.service_requests as request
      where request.id = worker_service_reports.service_request_id
        and request.worker_id = (select auth.uid())
    )
  );

drop policy if exists "Workers can read own service reports"
  on public.worker_service_reports;
create policy "Workers can read own service reports"
  on public.worker_service_reports
  for select
  to authenticated
  using (worker_id = (select auth.uid()));

drop policy if exists "Admins can read worker service reports"
  on public.worker_service_reports;
create policy "Admins can read worker service reports"
  on public.worker_service_reports
  for select
  to authenticated
  using (public.is_admin());

drop policy if exists "Admins can update worker service reports"
  on public.worker_service_reports;
create policy "Admins can update worker service reports"
  on public.worker_service_reports
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

revoke all on public.worker_service_reports from anon, authenticated;
grant select, insert, update on public.worker_service_reports to authenticated;
