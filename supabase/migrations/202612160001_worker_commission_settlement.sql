alter table public.service_requests
  add column if not exists worker_commission_amount numeric(12,2) not null default 0,
  add column if not exists commission_status text not null default 'Not Due'
    check (commission_status in ('Not Due', 'Pending', 'Submitted', 'Paid')),
  add column if not exists commission_payment_reference text not null default '',
  add column if not exists commission_paid_at timestamptz;

drop function if exists public.mark_service_request_paid(uuid);

create or replace function public.mark_service_request_paid(request_id uuid)
returns public.service_requests
language plpgsql
security definer
set search_path = ''
as $$
declare
  updated_request public.service_requests;
begin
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

revoke all on function public.mark_service_request_paid(uuid) from public, anon;
grant execute on function public.mark_service_request_paid(uuid) to authenticated;

create or replace function public.submit_worker_commission(
  request_id uuid,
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
  if coalesce(trim(payment_reference), '') = '' then
    raise exception 'Enter the UPI transaction or payment reference.';
  end if;

  update public.service_requests as request
  set commission_status = 'Submitted',
      commission_payment_reference = trim(payment_reference),
      updated_at = now()
  where request.id = request_id
    and request.worker_id = (select auth.uid())
    and request.commission_status = 'Pending'
  returning request.* into updated_request;

  if not found then
    raise exception 'This commission is not awaiting submission.';
  end if;

  return updated_request;
end;
$$;

revoke all on function public.submit_worker_commission(uuid, text) from public, anon;
grant execute on function public.submit_worker_commission(uuid, text) to authenticated;

create or replace function public.confirm_worker_commission(request_id uuid)
returns public.service_requests
language plpgsql
security definer
set search_path = ''
as $$
declare
  updated_request public.service_requests;
begin
  if not public.is_admin() then
    raise exception 'Only an administrator can confirm worker commission.';
  end if;

  update public.service_requests as request
  set commission_status = 'Paid',
      commission_paid_at = now(),
      updated_at = now()
  where request.id = request_id
    and request.commission_status = 'Submitted'
  returning request.* into updated_request;

  if not found then
    raise exception 'This commission is not awaiting admin verification.';
  end if;

  return updated_request;
end;
$$;

revoke all on function public.confirm_worker_commission(uuid) from public, anon;
grant execute on function public.confirm_worker_commission(uuid) to authenticated;

create or replace function public.prevent_accepting_with_unpaid_commission()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status = 'Accepted'
    and old.status is distinct from 'Accepted'
    and new.worker_id = (select auth.uid())
    and exists (
      select 1
      from public.service_requests as outstanding
      where outstanding.worker_id = new.worker_id
        and outstanding.id <> new.id
        and outstanding.commission_status in ('Pending', 'Submitted')
    )
  then
    raise exception 'Pay your pending 5%% commission and wait for admin confirmation before accepting another job.';
  end if;

  return new;
end;
$$;

drop trigger if exists service_request_commission_acceptance_guard
  on public.service_requests;
create trigger service_request_commission_acceptance_guard
before update of status on public.service_requests
for each row
execute function public.prevent_accepting_with_unpaid_commission();
