create or replace function public.confirm_worker_commission(request_id uuid)
returns public.service_requests
language plpgsql
security definer
set search_path = ''
as $$
declare
  updated_request public.service_requests;
  current_status text;
begin
  if not public.is_admin() then
    raise exception 'Only an administrator can confirm worker commission.';
  end if;

  update public.service_requests as request
  set commission_status = 'Paid',
      commission_paid_at = coalesce(request.commission_paid_at, now()),
      updated_at = now()
  where request.id = $1
    and request.commission_status in ('Pending', 'Submitted', 'Rejected')
  returning request.* into updated_request;

  if found then
    return updated_request;
  end if;

  select request.*
    into updated_request
  from public.service_requests as request
  where request.id = $1
    and request.commission_status = 'Paid';

  if found then
    return updated_request;
  end if;

  select request.commission_status
    into current_status
  from public.service_requests as request
  where request.id = $1;

  if not found then
    raise exception 'Commission booking was not found.';
  end if;

  raise exception 'Commission status "%" cannot be confirmed.', current_status;
end;
$$;

revoke all on function public.confirm_worker_commission(uuid) from public, anon;
grant execute on function public.confirm_worker_commission(uuid) to authenticated;
