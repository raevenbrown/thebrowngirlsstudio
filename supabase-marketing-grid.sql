-- One private row that remembers the order of the Instagram grid preview (asked by Raeven, Dec 19, 2026). Owner only.
create table if not exists public.marketing_grid (
  id int primary key default 1 check (id = 1),
  grid jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now());
alter table public.marketing_grid enable row level security;
revoke all on public.marketing_grid from anon, authenticated;
grant select, insert, update on public.marketing_grid to authenticated;
create policy "owner manages marketing_grid" on public.marketing_grid for all to authenticated
  using ((select nb__owner())) with check ((select nb__owner()));
