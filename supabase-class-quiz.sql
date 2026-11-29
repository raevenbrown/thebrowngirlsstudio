-- AI Lab: end-of-class quiz inside the Studio (Nov 29, 2026).
-- Teacher taps "Start quiz" on a class code in the pipeline -> every saved Studio
-- in that class pops the quiz up within 10 s. No names; grade comes from the site.
alter table public.class_codes add column if not exists quiz_open boolean not null default false;

create table if not exists public.class_quiz (
  id bigserial primary key,
  answer_id text not null unique,
  class_code text not null,
  site_code text not null,
  grade text,
  liked int check (liked between 1 and 5),
  fav text,
  come_back text check (come_back in ('Yes','Maybe','No')),
  best_prompt text,
  better text check (better in ('A','B')),
  created_at timestamptz not null default now()
);
alter table public.class_quiz enable row level security;
drop policy if exists "owner manages class quiz" on public.class_quiz;
create policy "owner manages class quiz" on public.class_quiz for all to authenticated
  using ((select auth.uid()) = '0963ed31-f130-4994-a18f-cd8d6e6a2529'::uuid)
  with check ((select auth.uid()) = '0963ed31-f130-4994-a18f-cd8d6e6a2529'::uuid);

create or replace function public.get_class_quiz(p_site_code text)
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select c.quiz_open and c.active from class_sites s join class_codes c on c.code = s.class_code
                   where s.site_code = upper(trim(p_site_code)) limit 1), false);
$$;
revoke all on function public.get_class_quiz(text) from public;
grant execute on function public.get_class_quiz(text) to anon, authenticated, service_role;

create or replace function public.submit_class_quiz(p_answer_id text, p_site_code text, p_liked int, p_fav text, p_back text, p_best text, p_better text)
returns boolean language plpgsql security definer set search_path = public as $$
declare v_code text; v_grade text;
begin
  select s.class_code, s.grade into v_code, v_grade
    from class_sites s join class_codes c on c.code = s.class_code
   where s.site_code = upper(trim(p_site_code)) and c.active and c.quiz_open limit 1;
  if v_code is null then return false; end if;
  if p_answer_id is null or length(p_answer_id) not between 8 and 40 then return false; end if;
  insert into class_quiz (answer_id, class_code, site_code, grade, liked, fav, come_back, best_prompt, better)
  values (p_answer_id, v_code, upper(trim(p_site_code)), v_grade,
          case when p_liked between 1 and 5 then p_liked end,
          left(nullif(trim(p_fav),''), 200),
          case when p_back in ('Yes','Maybe','No') then p_back end,
          left(nullif(trim(p_best),''), 300),
          case when p_better in ('A','B') then p_better end)
  on conflict (answer_id) do update set liked = excluded.liked, fav = excluded.fav, come_back = excluded.come_back,
     best_prompt = excluded.best_prompt, better = excluded.better, created_at = now();
  return true;
end $$;
revoke all on function public.submit_class_quiz(text, text, int, text, text, text, text) from public;
grant execute on function public.submit_class_quiz(text, text, int, text, text, text, text) to anon, authenticated, service_role;
