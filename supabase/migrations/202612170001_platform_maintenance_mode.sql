create table if not exists public.platform_settings (
  id boolean primary key default true check (id),
  maintenance_enabled boolean not null default false,
  updated_at timestamptz not null default now()
);

insert into public.platform_settings (id, maintenance_enabled)
values (true, false)
on conflict (id) do nothing;

alter table public.platform_settings enable row level security;

drop policy if exists "Anyone can read maintenance mode"
  on public.platform_settings;
create policy "Anyone can read maintenance mode"
  on public.platform_settings
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can manage maintenance mode"
  on public.platform_settings;
create policy "Admins can manage maintenance mode"
  on public.platform_settings
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

grant select on public.platform_settings to anon, authenticated;
grant insert, update on public.platform_settings to authenticated;
