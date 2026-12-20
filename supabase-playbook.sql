-- Activity log for classes and events, plus posting time and trial details on posts (asked by Raeven, Dec 20, 2026). Owner only.
create table if not exists public.activity_log (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  activity text not null, place text not null, done_on date not null, kind text, who text,
  status text not null default 'done' check (status in ('planned','done')),
  headcount int check (headcount >= 0), fun numeric check (fun between 1 and 5), got_it numeric check (got_it between 1 and 5),
  signups int check (signups >= 0), worked text, change_next text);
alter table public.activity_log enable row level security;
revoke all on public.activity_log from anon, authenticated;
grant select, insert, update, delete on public.activity_log to authenticated;
create policy "owner manages activity_log" on public.activity_log for all to authenticated
  using ((select nb__owner())) with check ((select nb__owner()));
alter table public.marketing_posts
  add column if not exists post_time time, add column if not exists account text,
  add column if not exists is_trial boolean not null default false,
  add column if not exists watch_secs int, add column if not exists follows int;
