-- Saturday class media folders (asked by Raeven, Dec 19, 2026).
-- Owner-only access stays as it is: the existing policy on marketing_posts covers these columns.
alter table public.marketing_posts
  add column if not exists student_id bigint references public.student_profiles(id) on delete set null,
  add column if not exists audience text check (audience in ('parents','social'));
