alter table public.worker_reviews
  add column if not exists customer_name text not null default 'Customer';

update public.worker_reviews as review
set customer_name = coalesce(
  nullif(btrim(profile.full_name), ''),
  'Customer'
)
from public.profiles as profile
where profile.id = review.customer_id
  and review.customer_name = 'Customer';

create or replace function public.set_worker_review_customer_name()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  select coalesce(nullif(btrim(profile.full_name), ''), 'Customer')
  into new.customer_name
  from public.profiles as profile
  where profile.id = new.customer_id;

  new.customer_name := coalesce(new.customer_name, 'Customer');
  return new;
end;
$$;

revoke all on function public.set_worker_review_customer_name() from public, anon;
grant execute on function public.set_worker_review_customer_name() to authenticated;

drop trigger if exists set_worker_review_customer_name on public.worker_reviews;
create trigger set_worker_review_customer_name
before insert on public.worker_reviews
for each row
execute function public.set_worker_review_customer_name();
