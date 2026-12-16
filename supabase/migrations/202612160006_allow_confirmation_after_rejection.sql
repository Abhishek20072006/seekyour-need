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
  where request.id = $1
    and request.commission_status in ('Pending', 'Submitted', 'Rejected')
  returning request.* into updated_request;

  if not found then
    raise exception 'This commission is not awaiting admin confirmation.';
  end if;

  return updated_request;
end;
$$;

revoke all on function public.confirm_worker_commission(uuid) from public, anon;
grant execute on function public.confirm_worker_commission(uuid) to authenticated;
