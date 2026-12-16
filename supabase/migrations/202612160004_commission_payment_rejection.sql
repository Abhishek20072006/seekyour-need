alter table public.service_requests
  drop constraint if exists service_requests_commission_status_check;

alter table public.service_requests
  add constraint service_requests_commission_status_check
  check (commission_status in ('Not Due', 'Pending', 'Submitted', 'Rejected', 'Paid'));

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
    and request.commission_status in ('Pending', 'Rejected')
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

create or replace function public.admin_reject_worker_commission(request_id uuid)
returns public.service_requests
language plpgsql
security definer
set search_path = ''
as $$
declare
  updated_request public.service_requests;
begin
  if not public.is_admin() then
    raise exception 'Only an administrator can mark a worker commission as not received.';
  end if;

  update public.service_requests as request
  set commission_status = 'Rejected',
      updated_at = now()
  where request.id = $1
    and request.commission_status = 'Submitted'
  returning request.* into updated_request;

  if not found then
    raise exception 'Only submitted commission payments can be marked not received.';
  end if;

  return updated_request;
end;
$$;

revoke all on function public.admin_reject_worker_commission(uuid)
  from public, anon;
grant execute on function public.admin_reject_worker_commission(uuid)
  to authenticated;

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
        and outstanding.commission_status in ('Pending', 'Submitted', 'Rejected')
    )
  then
    raise exception 'Pay your pending commission and wait for admin confirmation before accepting another job.';
  end if;

  return new;
end;
$$;
