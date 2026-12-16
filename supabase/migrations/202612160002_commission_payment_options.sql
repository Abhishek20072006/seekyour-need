alter table public.service_requests
  add column if not exists commission_payment_method text not null default '';

create table if not exists public.commission_payment_settings (
  id boolean primary key default true check (id),
  upi_id text not null default '',
  upi_account_name text not null default '',
  bank_name text not null default '',
  bank_account_name text not null default '',
  bank_account_number text not null default '',
  bank_ifsc text not null default '',
  updated_at timestamptz not null default now()
);

alter table public.commission_payment_settings enable row level security;

create or replace function public.is_worker()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles as profile
    where profile.id = (select auth.uid())
      and profile.role = 'worker'
  );
$$;

revoke all on function public.is_worker() from public, anon;
grant execute on function public.is_worker() to authenticated;

drop policy if exists "Authenticated users can read commission payment settings"
  on public.commission_payment_settings;
create policy "Authenticated users can read commission payment settings"
  on public.commission_payment_settings
  for select
  to authenticated
  using (public.is_admin() or public.is_worker());

drop policy if exists "Admins can manage commission payment settings"
  on public.commission_payment_settings;
create policy "Admins can manage commission payment settings"
  on public.commission_payment_settings
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

grant select, insert, update
  on public.commission_payment_settings
  to authenticated;

drop function if exists public.submit_worker_commission(uuid, text);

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
    and request.commission_status = 'Pending'
  returning request.* into updated_request;

  if not found then
    raise exception 'This commission is not awaiting payment submission.';
  end if;

  return updated_request;
end;
$$;

revoke all on function public.submit_worker_commission(uuid, text, text)
  from public, anon;
grant execute on function public.submit_worker_commission(uuid, text, text)
  to authenticated;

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
      worker_commission_amount = round(coalesce(request.estimated_price, 0) * 0.05, 2),
      commission_status = 'Pending',
      updated_at = now()
  where request.id = request_id
    and request.status = 'Completed'
    and request.payment_status = 'Pending'
  returning request.* into updated_request;

  if not found then
    raise exception 'Only completed bookings with pending customer payment can be marked paid.';
  end if;

  return updated_request;
end;
$$;

revoke all on function public.admin_mark_service_request_paid(uuid)
  from public, anon;
grant execute on function public.admin_mark_service_request_paid(uuid)
  to authenticated;
