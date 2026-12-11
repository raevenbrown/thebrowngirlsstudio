-- Founder Notebook (Dec 9, 2026) — applied to project qlgnstoesdzmkcmyaqyw as migration "founder_notebook_v1".
-- Kept here as a record. Approved by Raeven Dec 9.
--
-- How it works
--   * Students never read tables. notebook.html only calls the nb_* functions with their 6-letter student code.
--   * The code is stored hashed (sha256 + a private pepper). Mrs. Brown sees a new code once, when she makes/resets it.
--   * Wrong codes are rate-limited per network (20 tries / 10 min) and globally (300 / 10 min).
--   * Teacher functions (nb_t_*) only work for the owner account (same uid as every other owner-only policy).
--   * Tables keep RLS on with owner-only policies, like student_profiles.

-- ---------- columns on student_profiles ----------
alter table public.student_profiles
  add column if not exists student_code_hash text unique,
  add column if not exists is_demo boolean not null default false,
  add column if not exists roadmap jsonb not null default '{}'::jsonb check (pg_column_size(roadmap) <= 40000),
  add column if not exists needs_help boolean not null default false,
  add column if not exists help_seen_at timestamptz,
  add column if not exists notes_parent_visible boolean not null default false;

-- ---------- new tables ----------
create table if not exists public.student_progress (
  id bigint generated always as identity primary key,
  student_id bigint not null references public.student_profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  kind text not null check (kind in ('session','home','lesson','edit')),
  version text,
  session_date date,
  where_at text check (where_at in ('class','home')),
  built text check (length(built) <= 1000),
  tested text check (length(tested) <= 1000),
  next_step text check (length(next_step) <= 1000),
  home_mission text check (length(home_mission) <= 2000),
  teacher_notes jsonb not null default '{}'::jsonb check (pg_column_size(teacher_notes) <= 6000),
  card_answers jsonb not null default '{}'::jsonb check (pg_column_size(card_answers) <= 20000),
  change jsonb
);
create index if not exists student_progress_student on public.student_progress(student_id, created_at);

create table if not exists public.student_lessons (
  student_id bigint not null references public.student_profiles(id) on delete cascade,
  lesson_id text not null check (lesson_id ~ '^[a-z0-9-]{1,40}$'),
  state jsonb not null default '{}'::jsonb check (pg_column_size(state) <= 20000),
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (student_id, lesson_id)
);

create table if not exists public.student_notes (
  id bigint generated always as identity primary key,
  student_id bigint not null references public.student_profiles(id) on delete cascade,
  kind text not null default 'note' check (kind in ('note','request')),
  divider int check (divider between 0 and 4),
  page text not null check (page ~ '^[a-z0-9-]{1,40}$'),
  field text,
  body text not null default '' check (length(body) <= 4000),
  status text not null default 'open' check (status in ('open','approved','declined')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists student_notes_one_per_page on public.student_notes(student_id, page) where kind = 'note';

create table if not exists public.student_sops (
  id bigint generated always as identity primary key,
  student_id bigint not null references public.student_profiles(id) on delete cascade,
  sop_key text not null check (sop_key ~ '^[a-z0-9-]{1,40}$'),
  divider int check (divider between 1 and 4),
  title text not null default '' check (length(title) <= 200),
  why text not null default '' check (length(why) <= 1000),
  steps jsonb not null default '[]'::jsonb check (jsonb_typeof(steps) = 'array' and jsonb_array_length(steps) <= 15 and pg_column_size(steps) <= 8000),
  done_when text not null default '' check (length(done_when) <= 500),
  owner text not null default '' check (length(owner) <= 100),
  status text not null default 'draft' check (status in ('draft','final')),
  teacher_comment text check (length(teacher_comment) <= 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (student_id, sop_key)
);

create table if not exists public.student_help (
  id bigint generated always as identity primary key,
  student_id bigint not null references public.student_profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  sender text not null check (sender in ('student','teacher','system')),
  message text not null check (length(message) between 1 and 600)
);
create index if not exists student_help_student on public.student_help(student_id, created_at);

create table if not exists public.nb_attempts (ip text not null, at timestamptz not null default now());
create index if not exists nb_attempts_ip_at on public.nb_attempts(ip, at);

create table if not exists public.nb_secret (id int primary key default 1 check (id = 1), pepper text not null);
insert into public.nb_secret(pepper) values (encode(gen_random_bytes(24), 'hex')) on conflict do nothing;

-- RLS: owner only, same as student_profiles
do $$ declare t text; begin
  foreach t in array array['student_progress','student_lessons','student_notes','student_sops','student_help','nb_attempts','nb_secret'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "owner manages %s" on public.%I', t, t);
    if t <> 'nb_secret' then
      execute format('create policy "owner manages %s" on public.%I for all to authenticated using ((select auth.uid()) = %L::uuid) with check ((select auth.uid()) = %L::uuid)', t, t, '0963ed31-f130-4994-a18f-cd8d6e6a2529', '0963ed31-f130-4994-a18f-cd8d6e6a2529');
    end if;
  end loop;
end $$;
revoke all on public.nb_secret from anon, authenticated;

-- ---------- internal helpers (not callable from the site) ----------
create or replace function public.nb__owner() returns boolean language sql stable set search_path = public as $$
  select coalesce((select auth.uid()) = '0963ed31-f130-4994-a18f-cd8d6e6a2529'::uuid, false) $$;

create or replace function public.nb__hash(p text) returns text language sql stable security definer set search_path = public as $$
  select encode(sha256(convert_to((select pepper from nb_secret where id = 1) || upper(trim(coalesce(p, ''))), 'UTF8')), 'hex') $$;

create or replace function public.nb__ip() returns text language sql stable set search_path = public as $$
  select coalesce(nullif(current_setting('request.headers', true), '')::json->>'cf-connecting-ip',
                  trim(split_part(nullif(current_setting('request.headers', true), '')::json->>'x-forwarded-for', ',', 1)),
                  'unknown') $$;

-- Returns the student id, null for a wrong code, -1 when too many wrong tries.
create or replace function public.nb__student(p_code text) returns bigint language plpgsql security definer set search_path = public as $$
declare v_ip text := nb__ip(); v_id bigint;
begin
  if (select count(*) from nb_attempts where ip = v_ip and at > now() - interval '10 minutes') >= 20
     or (select count(*) from nb_attempts where at > now() - interval '10 minutes') >= 300 then return -1; end if;
  if coalesce(p_code, '') ~* '^\s*[A-HJ-NP-Z2-9]{6}\s*$' then
    select id into v_id from student_profiles where student_code_hash = nb__hash(p_code);
  end if;
  if v_id is null then
    insert into nb_attempts(ip) values (v_ip);
    if random() < 0.05 then delete from nb_attempts where at < now() - interval '1 day'; end if;
  end if;
  return v_id;
end $$;

create or replace function public.nb__err(v_id bigint) returns jsonb language sql immutable as $$
  select jsonb_build_object('ok', false, 'error', case when v_id = -1 then 'too_many_tries' else 'bad_code' end) $$;

-- Same rules as the Studio's priv(): no email, link, phone/long number, street address, or "my name is / I live at…"
create or replace function public.nb__private(t text) returns text language sql immutable as $$
  select case
    when t is null then null
    when t ~ '@' then 'an email address'
    when t ~* '(https?:|www\.|\.(com|net|org|edu|gov|io|co)\M)' then 'a web link'
    when length(regexp_replace(t, '\D', '', 'g')) >= 7 or t ~ '\d{5,}' then 'a phone number or long number'
    when t ~* '\m\d{1,5}\s+[a-z]+\s+(st|street|ave|avenue|rd|road|dr|drive|ln|lane|blvd|boulevard|ct|court|way)\M' then 'a street address'
    when t ~* '\m(my name is|i am called|my full name|i live (at|on|in)|my address|my phone|my number|call me at|my school is|i go to)\M' then 'private info'
    else null end $$;

create or replace function public.nb__new_code() returns text language plpgsql security definer set search_path = public as $$
declare a text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; c text;
begin
  loop
    c := ''; for i in 1..6 loop c := c || substr(a, 1 + floor(random() * 32)::int, 1); end loop;
    exit when not exists (select 1 from student_profiles where student_code_hash = nb__hash(c));
  end loop;
  return c;
end $$;

create or replace function public.nb__latest_version(p_id bigint) returns text language sql stable set search_path = public as $$
  select coalesce((select version from student_progress where student_id = p_id and kind in ('session','home') order by created_at desc limit 1), 'V0') $$;

-- Applies new business details, logging each changed field (old -> new) on the timeline.
create or replace function public.nb__apply_details(p_id bigint, p_details jsonb, p_by text) returns jsonb language plpgsql security definer set search_path = public as $$
declare old jsonb; k text; ch jsonb := '{}'::jsonb; allowed text[] := array['name','founder','sells','for_who','audience','accent','affirmations'];
begin
  select coalesce(roadmap->'details', '{}'::jsonb) into old from student_profiles where id = p_id;
  for k in select jsonb_object_keys(p_details) loop
    if not (k = any(allowed)) then continue; end if;
    if k = 'accent' and (p_details->>k) !~ '^#[0-9A-Fa-f]{6}$' then continue; end if;
    if k = 'founder' then p_details := jsonb_set(p_details, '{founder}', to_jsonb(split_part(trim(p_details->>'founder'), ' ', 1))); end if;
    if (old->k) is distinct from (p_details->k) then
      ch := ch || jsonb_build_object(k, jsonb_build_object('old', old->k, 'new', p_details->k));
    end if;
  end loop;
  if ch <> '{}'::jsonb then
    update student_profiles set roadmap = jsonb_set(coalesce(roadmap, '{}'::jsonb), '{details}', old || (select coalesce(jsonb_object_agg(key, value), '{}'::jsonb) from jsonb_each(p_details) where key = any(allowed) and (key <> 'accent' or value #>> '{}' ~ '^#[0-9A-Fa-f]{6}$'))), updated_at = now() where id = p_id;
    insert into student_progress(student_id, kind, version, change) values (p_id, 'edit', nb__latest_version(p_id), jsonb_build_object('by', p_by, 'fields', ch));
  end if;
  return ch;
end $$;

-- ---------- student functions (anon, keyed by code) ----------
create or replace function public.nb_open(p_code text) returns jsonb language plpgsql security definer set search_path = public as $$
declare v_id bigint := nb__student(p_code); p student_profiles;
begin
  if v_id is null or v_id < 0 then return nb__err(v_id); end if;
  select * into p from student_profiles where id = v_id;
  return jsonb_build_object('ok', true,
    'student', jsonb_build_object('first_name', coalesce(nullif(p.roadmap #>> '{details,founder}', ''), split_part(p.student_name, ' ', 1)), 'is_demo', p.is_demo, 'grade', p.student_grade),
    'roadmap', p.roadmap,
    'lessons', coalesce((select jsonb_object_agg(lesson_id, jsonb_build_object('state', state, 'completed_at', completed_at)) from student_lessons where student_id = v_id), '{}'::jsonb),
    'notes', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'kind', kind, 'divider', divider, 'page', page, 'field', field, 'body', body, 'status', status, 'updated_at', updated_at) order by updated_at desc) from student_notes where student_id = v_id), '[]'::jsonb),
    'sops', coalesce((select jsonb_agg(jsonb_build_object('sop_key', sop_key, 'divider', divider, 'title', title, 'why', why, 'steps', steps, 'done_when', done_when, 'owner', owner, 'status', status, 'teacher_comment', teacher_comment, 'updated_at', updated_at) order by divider, sop_key) from student_sops where student_id = v_id), '[]'::jsonb),
    'timeline', coalesce((select jsonb_agg(jsonb_build_object('kind', kind, 'version', version, 'session_date', session_date, 'where_at', where_at, 'built', built, 'tested', tested, 'next_step', next_step, 'home_mission', home_mission, 'change', change, 'created_at', created_at) order by created_at) from student_progress where student_id = v_id and kind in ('session','home','edit','lesson')), '[]'::jsonb),
    'help', nb__help(v_id, p.help_seen_at, p.needs_help));
end $$;

create or replace function public.nb__help(v_id bigint, v_seen timestamptz, v_needs boolean) returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('needs_help', v_needs,
    'unread', (select count(*) from student_help where student_id = v_id and sender = 'teacher' and created_at > coalesce(v_seen, 'epoch'::timestamptz)),
    'messages', coalesce((select jsonb_agg(jsonb_build_object('sender', sender, 'message', message, 'at', created_at) order by created_at) from (select * from student_help where student_id = v_id order by created_at desc limit 100) h), '[]'::jsonb)) $$;

create or replace function public.nb_help_status(p_code text) returns jsonb language plpgsql security definer set search_path = public as $$
declare v_id bigint := nb__student(p_code); p student_profiles;
begin
  if v_id is null or v_id < 0 then return nb__err(v_id); end if;
  select * into p from student_profiles where id = v_id;
  return jsonb_build_object('ok', true, 'help', nb__help(v_id, p.help_seen_at, p.needs_help));
end $$;

create or replace function public.nb_help_send(p_code text, p_message text) returns jsonb language plpgsql security definer set search_path = public as $$
declare v_id bigint := nb__student(p_code); why text := nb__private(p_message);
begin
  if v_id is null or v_id < 0 then return nb__err(v_id); end if;
  if coalesce(trim(p_message), '') = '' then return jsonb_build_object('ok', false, 'error', 'empty'); end if;
  if why is not null then return jsonb_build_object('ok', false, 'error', 'private', 'what', why); end if;
  if (select count(*) from student_help where student_id = v_id and sender = 'student' and created_at > now() - interval '10 minutes') >= 20 then
    return jsonb_build_object('ok', false, 'error', 'slow_down'); end if;
  insert into student_help(student_id, sender, message) values (v_id, 'student', left(trim(p_message), 600));
  update student_profiles set needs_help = true where id = v_id;
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.nb_help_seen(p_code text) returns jsonb language plpgsql security definer set search_path = public as $$
declare v_id bigint := nb__student(p_code);
begin
  if v_id is null or v_id < 0 then return nb__err(v_id); end if;
  update student_profiles set help_seen_at = now() where id = v_id;
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.nb_save_lesson(p_code text, p_lesson text, p_state jsonb, p_completed boolean) returns jsonb language plpgsql security definer set search_path = public as $$
declare v_id bigint := nb__student(p_code); was timestamptz;
begin
  if v_id is null or v_id < 0 then return nb__err(v_id); end if;
  if p_lesson !~ '^[a-z0-9-]{1,40}$' or p_state is null or jsonb_typeof(p_state) <> 'object' or pg_column_size(p_state) > 20000 then
    return jsonb_build_object('ok', false, 'error', 'bad_data'); end if;
  if nb__private(p_state::text) is not null then return jsonb_build_object('ok', false, 'error', 'private', 'what', nb__private(p_state::text)); end if;
  select completed_at into was from student_lessons where student_id = v_id and lesson_id = p_lesson;
  insert into student_lessons(student_id, lesson_id, state, completed_at, updated_at)
    values (v_id, p_lesson, p_state, case when p_completed then now() end, now())
    on conflict (student_id, lesson_id) do update set state = excluded.state, updated_at = now(),
      completed_at = coalesce(student_lessons.completed_at, excluded.completed_at);
  if p_completed and was is null then
    insert into student_progress(student_id, kind, version, where_at, card_answers) values (v_id, 'lesson', p_lesson, 'class', coalesce(p_state->'answers', '{}'::jsonb));
    if p_lesson = 'day1' then
      update student_profiles set roadmap = jsonb_set(coalesce(roadmap, '{}'::jsonb), '{checklist}', coalesce(roadmap->'checklist', '{}'::jsonb) || '{"brand_words":true,"who_for":true}'::jsonb) where id = v_id;
    end if;
  end if;
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.nb_save_note(p_code text, p_divider int, p_page text, p_body text) returns jsonb language plpgsql security definer set search_path = public as $$
declare v_id bigint := nb__student(p_code); why text := nb__private(p_body);
begin
  if v_id is null or v_id < 0 then return nb__err(v_id); end if;
  if p_page !~ '^[a-z0-9-]{1,40}$' or length(coalesce(p_body, '')) > 4000 then return jsonb_build_object('ok', false, 'error', 'bad_data'); end if;
  if why is not null then return jsonb_build_object('ok', false, 'error', 'private', 'what', why); end if;
  insert into student_notes(student_id, kind, divider, page, body) values (v_id, 'note', p_divider, p_page, coalesce(p_body, ''))
    on conflict (student_id, page) where kind = 'note' do update set body = excluded.body, divider = excluded.divider, updated_at = now();
  return jsonb_build_object('ok', true, 'at', now());
end $$;

create or replace function public.nb_request_change(p_code text, p_field text, p_value text) returns jsonb language plpgsql security definer set search_path = public as $$
declare v_id bigint := nb__student(p_code); why text := nb__private(p_value);
begin
  if v_id is null or v_id < 0 then return nb__err(v_id); end if;
  if p_field not in ('name','founder','sells','for_who','audience','accent','affirmations') or coalesce(trim(p_value), '') = '' or length(p_value) > 400 then
    return jsonb_build_object('ok', false, 'error', 'bad_data'); end if;
  if why is not null then return jsonb_build_object('ok', false, 'error', 'private', 'what', why); end if;
  if (select count(*) from student_notes where student_id = v_id and kind = 'request' and status = 'open') >= 10 then
    return jsonb_build_object('ok', false, 'error', 'slow_down'); end if;
  insert into student_notes(student_id, kind, divider, page, field, body) values (v_id, 'request', 0, 'request', p_field, trim(p_value));
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.nb_save_sop(p_code text, p_key text, p_divider int, p_sop jsonb, p_final boolean) returns jsonb language plpgsql security definer set search_path = public as $$
declare v_id bigint := nb__student(p_code); why text;
begin
  if v_id is null or v_id < 0 then return nb__err(v_id); end if;
  if p_key !~ '^[a-z0-9-]{1,40}$' or p_sop is null or jsonb_typeof(p_sop) <> 'object' or jsonb_typeof(coalesce(p_sop->'steps', '[]')) <> 'array' then
    return jsonb_build_object('ok', false, 'error', 'bad_data'); end if;
  why := nb__private(p_sop::text);
  if why is not null then return jsonb_build_object('ok', false, 'error', 'private', 'what', why); end if;
  insert into student_sops(student_id, sop_key, divider, title, why, steps, done_when, owner, status)
    values (v_id, p_key, p_divider, left(coalesce(p_sop->>'title', ''), 200), left(coalesce(p_sop->>'why', ''), 1000),
            coalesce((select jsonb_agg(left(x, 300)) from (select jsonb_array_elements_text(p_sop->'steps') x limit 15) s), '[]'::jsonb),
            left(coalesce(p_sop->>'done_when', ''), 500), left(coalesce(p_sop->>'owner', ''), 100), case when p_final then 'final' else 'draft' end)
    on conflict (student_id, sop_key) do update set divider = excluded.divider, title = excluded.title, why = excluded.why, steps = excluded.steps,
      done_when = excluded.done_when, owner = excluded.owner, status = excluded.status, updated_at = now();
  if p_final then
    update student_profiles set roadmap = jsonb_set(coalesce(roadmap, '{}'::jsonb), '{checklist}', coalesce(roadmap->'checklist', '{}'::jsonb) || jsonb_build_object('sop_' || p_key, true)) where id = v_id;
  end if;
  return jsonb_build_object('ok', true, 'at', now());
end $$;

-- ---------- teacher functions (owner only) ----------
create or replace function public.nb_t_overview() returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if not nb__owner() then raise exception 'owner only'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object(
    'id', p.id, 'student_name', p.student_name, 'grade', p.student_grade, 'cohort', p.cohort, 'parent_email', p.parent_email,
    'is_demo', p.is_demo, 'has_code', p.student_code_hash is not null, 'roadmap', p.roadmap, 'needs_help', p.needs_help,
    'help', nb__help(p.id, p.help_seen_at, p.needs_help),
    'last_student_help', (select max(created_at) from student_help where student_id = p.id and sender = 'student'),
    'lessons', coalesce((select jsonb_object_agg(lesson_id, jsonb_build_object('state', state, 'completed_at', completed_at, 'updated_at', updated_at)) from student_lessons where student_id = p.id), '{}'::jsonb),
    'notes', coalesce((select jsonb_agg(to_jsonb(n) - 'student_id' order by n.updated_at desc) from student_notes n where n.student_id = p.id), '[]'::jsonb),
    'sops', coalesce((select jsonb_agg(to_jsonb(s) - 'student_id' order by s.divider, s.sop_key) from student_sops s where s.student_id = p.id), '[]'::jsonb),
    'timeline', coalesce((select jsonb_agg(to_jsonb(t) - 'student_id' order by t.created_at) from student_progress t where t.student_id = p.id), '[]'::jsonb)
  ) order by p.is_demo, p.id) from student_profiles p where p.cohort is distinct from 'Test' or p.is_demo), '[]'::jsonb);
end $$;

-- Makes a new 6-letter code (the old one stops working). Shown once. Also sets up an empty notebook if needed.
create or replace function public.nb_t_reset_code(p_id bigint) returns text language plpgsql security definer set search_path = public as $$
declare c text; d jsonb;
begin
  if not nb__owner() then raise exception 'owner only'; end if;
  c := nb__new_code();
  select jsonb_build_object('founder', split_part(student_name, ' ', 1), 'accent', '#E18498',
    'affirmations', '["I am authentic.","I am a founder.","I build with AI.","My ideas matter."]'::jsonb) into d from student_profiles where id = p_id;
  update student_profiles set student_code_hash = nb__hash(c),
    roadmap = (case when roadmap = '{}'::jsonb then jsonb_build_object('details', d, 'unlocked', '{"dividers":[1],"pages":[]}'::jsonb, 'checklist', '{}'::jsonb) else roadmap end)
              || case when is_demo then jsonb_build_object('demo_code', c) else '{}'::jsonb end,
    updated_at = now()
  where id = p_id;
  if not found then raise exception 'student not found'; end if;
  return c;
end $$;

create or replace function public.nb_t_set_details(p_id bigint, p_details jsonb) returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if not nb__owner() then raise exception 'owner only'; end if;
  return nb__apply_details(p_id, p_details, 'Mrs. Brown');
end $$;

-- what: 'divider' (key '1'..'4') | 'page' (key = page id) | 'check' (key = checklist key)
create or replace function public.nb_t_toggle(p_id bigint, p_what text, p_key text, p_on boolean) returns jsonb language plpgsql security definer set search_path = public as $$
declare r jsonb; arr jsonb;
begin
  if not nb__owner() then raise exception 'owner only'; end if;
  if p_key !~ '^[a-z0-9_-]{1,40}$' then raise exception 'bad key'; end if;
  select coalesce(roadmap, '{}'::jsonb) into r from student_profiles where id = p_id;
  if p_what = 'check' then
    r := jsonb_set(r, '{checklist}', coalesce(r->'checklist', '{}'::jsonb) || jsonb_build_object(p_key, p_on));
  elsif p_what in ('divider','page') then
    arr := coalesce(r #> array['unlocked', p_what || 's'], '[]'::jsonb);
    arr := (select coalesce(jsonb_agg(distinct x), '[]'::jsonb) from (
              select x from jsonb_array_elements(arr) x where x #>> '{}' <> p_key
              union all select case when p_what = 'divider' then to_jsonb(p_key::int) else to_jsonb(p_key) end where p_on) s);
    r := jsonb_set(r, '{unlocked}', coalesce(r->'unlocked', '{}'::jsonb) || jsonb_build_object(p_what || 's', arr));
  else raise exception 'bad what'; end if;
  update student_profiles set roadmap = r, updated_at = now() where id = p_id;
  return r;
end $$;

create or replace function public.nb_t_help_reply(p_id bigint, p_message text) returns void language plpgsql security definer set search_path = public as $$
begin
  if not nb__owner() then raise exception 'owner only'; end if;
  insert into student_help(student_id, sender, message) values (p_id, 'teacher', left(trim(p_message), 600));
end $$;

create or replace function public.nb_t_mark_helped(p_id bigint) returns void language plpgsql security definer set search_path = public as $$
begin
  if not nb__owner() then raise exception 'owner only'; end if;
  insert into student_help(student_id, sender, message) values (p_id, 'system', '✓ Marked helped');
  update student_profiles set needs_help = false where id = p_id;
end $$;

create or replace function public.nb_t_sop_comment(p_sop_id bigint, p_comment text) returns void language plpgsql security definer set search_path = public as $$
begin
  if not nb__owner() then raise exception 'owner only'; end if;
  update student_sops set teacher_comment = nullif(left(trim(p_comment), 1000), ''), updated_at = now() where id = p_sop_id;
end $$;

create or replace function public.nb_t_decide_request(p_note_id bigint, p_approve boolean) returns jsonb language plpgsql security definer set search_path = public as $$
declare n student_notes; v jsonb;
begin
  if not nb__owner() then raise exception 'owner only'; end if;
  select * into n from student_notes where id = p_note_id and kind = 'request' and status = 'open';
  if n.id is null then raise exception 'request not found'; end if;
  update student_notes set status = case when p_approve then 'approved' else 'declined' end, updated_at = now() where id = n.id;
  if p_approve then
    v := case when n.field = 'affirmations' then to_jsonb((select array_agg(trim(x)) from unnest(string_to_array(n.body, '|')) x where trim(x) <> '')) else to_jsonb(n.body) end;
    return nb__apply_details(n.student_id, jsonb_build_object(n.field, v), 'Student request, approved by Mrs. Brown');
  end if;
  return '{}'::jsonb;
end $$;

-- End-of-day hand-off: makes the session's version entry (V1, V2…) and, if given, opens the home mission page.
create or replace function public.nb_t_handoff(p_id bigint, p_date date, p_built text, p_tested text, p_next text, p_notes jsonb, p_home text, p_home_page text) returns jsonb language plpgsql security definer set search_path = public as $$
declare n int; v text;
begin
  if not nb__owner() then raise exception 'owner only'; end if;
  select count(*) + 1 into n from student_progress where student_id = p_id and kind = 'session';
  v := 'V' || n;
  insert into student_progress(student_id, kind, version, session_date, where_at, built, tested, next_step, teacher_notes, home_mission)
    values (p_id, 'session', v, coalesce(p_date, current_date), 'class', left(p_built, 1000), left(p_tested, 1000), left(p_next, 1000),
            coalesce(p_notes, '{}'::jsonb), nullif(left(trim(coalesce(p_home, '')), 2000), ''));
  if coalesce(trim(p_home), '') <> '' and coalesce(p_home_page, '') ~ '^[a-z0-9-]{1,40}$' then
    perform nb_t_toggle(p_id, 'page', p_home_page, true);
    update student_profiles set roadmap = roadmap || jsonb_build_object('home', coalesce(roadmap->'home', '{}'::jsonb) || jsonb_build_object(p_home_page, jsonb_build_object('text', trim(p_home), 'version', v || '.1'))) where id = p_id;
  end if;
  return jsonb_build_object('version', v);
end $$;

-- Puts the sample account (Jordan · Sunny Slime Co.) back to its starting point.
create or replace function public.nb__seed_demo(p_id bigint) returns void language plpgsql security definer set search_path = public as $$
declare code text;
begin
  select roadmap->>'demo_code' into code from student_profiles where id = p_id;
  delete from student_lessons where student_id = p_id;
  delete from student_notes where student_id = p_id;
  delete from student_sops where student_id = p_id;
  delete from student_help where student_id = p_id;
  delete from student_progress where student_id = p_id;
  update student_profiles set needs_help = false, help_seen_at = null, roadmap = jsonb_build_object(
    'details', jsonb_build_object('name', 'Sunny Slime Co.', 'founder', 'Jordan', 'sells', 'butter slime, cloud slime, glitter slime, slime kits',
      'audience', 'kids', 'for_who', 'Sunny Slime Co. is for kids who love making things with their hands.', 'accent', '#E18498',
      'affirmations', '["I am creative.","I am a founder.","I build with AI.","My ideas matter."]'::jsonb),
    'unlocked', '{"dividers":[1,2,3,4],"pages":[]}'::jsonb,
    'checklist', '{"llc":true,"ein":true,"email":true,"brand_words":true,"who_for":true,"mission":true,"sop_d1-brand":true,"colors":true,"first_product":true}'::jsonb,
    'home', '{"d1-home1":{"text":"Show your family your brand words. Ask: do these sound like Sunny Slime Co.? Change one word if they give you a better idea.","version":"V1.1"}}'::jsonb)
    || case when code is not null then jsonb_build_object('demo_code', code) else '{}'::jsonb end
  where id = p_id;
  insert into student_lessons(student_id, lesson_id, state, completed_at) values
    (p_id, 'day1', '{"answers":{"words":"bright, squishy, happy, fun, colorful","claude_said":"It was made to be helpful and honest.","mine":"Sunny Slime Co. is for kids who love making things.","theirs":"Sunny Slime Co. is for kids who love making things with their hands.","pick":"theirs"},"coins":90,"done":true}'::jsonb, now() - interval '20 days');
  insert into student_notes(student_id, kind, divider, page, body, updated_at) values
    (p_id, 'note', 1, 'd1-day1', 'Corpus = the pile of words AI learns from. My brand words are my tiny corpus! The AI guessed "confident" because it showed up the most.', now() - interval '20 days'),
    (p_id, 'note', 2, 'd2-day1', 'My colors: sunny yellow + sky blue. Claude gave me 3 slogans. I kept my own idea but used its word "squish".', now() - interval '6 days');
  insert into student_sops(student_id, sop_key, divider, title, why, steps, done_when, owner, status, teacher_comment, updated_at) values
    (p_id, 'd1-brand', 1, 'How we describe our brand', 'So everyone on our team talks about Sunny Slime Co. the same way.',
     '["Read our 5 brand words out loud: bright, squishy, happy, fun, colorful.","Say who it is for: kids who love making things with their hands.","Say our mission in one sentence.","Check: does it sound like us? If not, fix one word."]'::jsonb,
     'Anyone can describe Sunny Slime Co. in 30 seconds using our words.', 'The founder (Jordan), or anyone helping at a sale', 'final', 'Clear steps! Next time add an example sentence.', now() - interval '15 days');
  insert into student_progress(student_id, kind, version, session_date, where_at, built, tested, next_step, created_at) values
    (p_id, 'session', 'V1', current_date - 21, 'class', 'Brand words + who it''s for (Blueprint V1)', 'Asked Claude "Why were you created?" and caught an AI fib', 'Home: share brand words with family', now() - interval '21 days'),
    (p_id, 'home', 'V1.1', current_date - 18, 'home', 'Family picked a better brand word ("squishy")', 'Tested the 30-second brand description on a cousin', 'Next class: mission + first SOP', now() - interval '18 days'),
    (p_id, 'session', 'V2', current_date - 14, 'class', 'Mission + first SOP: How we describe our brand', 'Claude suggested 2 SOP fixes; Jordan kept 1', 'Colors, fonts + first product design', now() - interval '14 days'),
    (p_id, 'session', 'V3', current_date - 7, 'class', 'Colors, fonts + first product design', 'Made 3 label ideas with AI, picked 1', 'Write my slogan with AI', now() - interval '7 days');
end $$;

create or replace function public.nb_t_reset_demo() returns void language plpgsql security definer set search_path = public as $$
declare r record;
begin
  if not nb__owner() then raise exception 'owner only'; end if;
  for r in select id from student_profiles where is_demo loop perform nb__seed_demo(r.id); end loop;
end $$;

-- ---------- permissions ----------
do $$ declare f text; begin
  for f in select p.oid::regprocedure::text from pg_proc p join pg_namespace n on n.oid = p.pronamespace
           where n.nspname = 'public' and p.proname like 'nb\_%' loop
    execute 'revoke all on function ' || f || ' from public, anon, authenticated';
  end loop;
end $$;
grant execute on function public.nb_open(text), public.nb_help_status(text), public.nb_help_send(text, text), public.nb_help_seen(text),
  public.nb_save_lesson(text, text, jsonb, boolean), public.nb_save_note(text, int, text, text), public.nb_request_change(text, text, text),
  public.nb_save_sop(text, text, int, jsonb, boolean) to anon, authenticated;
grant execute on function public.nb_t_overview(), public.nb_t_reset_code(bigint), public.nb_t_set_details(bigint, jsonb),
  public.nb_t_toggle(bigint, text, text, boolean), public.nb_t_help_reply(bigint, text), public.nb_t_mark_helped(bigint),
  public.nb_t_sop_comment(bigint, text), public.nb_t_decide_request(bigint, boolean),
  public.nb_t_handoff(bigint, date, text, text, text, jsonb, text, text), public.nb_t_reset_demo() to authenticated;

-- ---------- data ----------
-- Sample account (never counted in pipeline revenue or seats: cohort 'Demo', is_demo = true).
insert into public.student_profiles(student_name, student_grade, cohort, level, notes, is_demo)
select 'Jordan (sample)', '5th', 'Demo', 'Placement', 'Sample Founder Notebook account for class walk-throughs. Not a real student. Never count in revenue or seats.', true
where not exists (select 1 from public.student_profiles where is_demo);
select public.nb__seed_demo(id) from public.student_profiles where is_demo;

-- Ariel: keep the code already on her card (her café code) as her student code. First name only in the notebook.
update public.student_profiles set
  student_code_hash = coalesce(student_code_hash, case when game_code is not null then public.nb__hash(game_code) end),
  roadmap = case when roadmap = '{}'::jsonb then jsonb_build_object(
    'details', jsonb_build_object('name', 'Authentic Daughters', 'founder', 'Ariel', 'sells', 'sweaters, sneakers, jewelry, totes', 'audience', 'girls',
      'for_who', '', 'accent', '#E18498', 'affirmations', '["I am authentic.","I am a founder.","I build with AI.","My ideas matter."]'::jsonb),
    'unlocked', '{"dividers":[1],"pages":[]}'::jsonb,
    'checklist', '{"llc":true}'::jsonb) else roadmap end
where id = 2;

-- After the migration (Dec 9): gave the sample account a code (shown on the teacher panel, since it is not a real child):
--   update student_profiles set student_code_hash = nb__hash(<new code>), roadmap = roadmap || jsonb_build_object('demo_code', <new code>) where is_demo;
-- Tested as anon: open / wrong code / private-info block / note / help / SOP / request / lesson save; 20 wrong codes -> too_many_tries.
-- Tested as owner: toggle, set_details (bad color ignored), handoff (V#), overview. Non-owner signed-in user -> "owner only".
-- Migration "founder_notebook_v1_search_path": pin search_path on the two helper functions (Supabase advisor).
alter function public.nb__err(bigint) set search_path = public;
alter function public.nb__private(text) set search_path = public;

-- ---------- Dec 11, 2026 fix: privacy check looks at typed text only ----------
-- The check used to scan the whole saved JSON, so counters (coins, panel, quiz answers) added up to 7+ digits
-- and were flagged as "a phone number", silently blocking every lesson and SOP save. Each text value is now
-- checked on its own.
create or replace function public.nb__private_json(j jsonb) returns text language sql immutable as $$
  select public.nb__private(v #>> '{}') from jsonb_path_query(j, 'strict $.**') v
  where jsonb_typeof(v) = 'string' and public.nb__private(v #>> '{}') is not null limit 1 $$;

do $$
declare d text;
begin
  d := pg_get_functiondef('public.nb_save_lesson'::regproc);
  if position('nb__private(p_state::text)' in d) > 0 then execute replace(d, 'nb__private(p_state::text)', 'nb__private_json(p_state)'); end if;
  d := pg_get_functiondef('public.nb_save_sop'::regproc);
  if position('nb__private(p_sop::text)' in d) > 0 then execute replace(d, 'nb__private(p_sop::text)', 'nb__private_json(p_sop)'); end if;
end $$;

-- Dec 11, 2026: students pick their notebook color on Day 1, plus ONE change later (sample student: unlimited).
create or replace function public.nb_set_color(p_code text, p_accent text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_id bigint := nb__student(p_code); n int; demo boolean;
begin
  if v_id is null or v_id < 0 then return nb__err(v_id); end if;
  if coalesce(p_accent, '') !~ '^#[0-9A-Fa-f]{6}$' then return jsonb_build_object('ok', false, 'error', 'bad_color'); end if;
  select coalesce((roadmap->>'color_picks')::int, 0), coalesce(is_demo, false) into n, demo from student_profiles where id = v_id;
  if n >= 2 and not demo then return jsonb_build_object('ok', false, 'error', 'no_changes_left', 'picks', n); end if;
  perform nb__apply_details(v_id, jsonb_build_object('accent', upper(p_accent)), 'Student (color pick)');
  update student_profiles set roadmap = jsonb_set(coalesce(roadmap, '{}'::jsonb), '{color_picks}', to_jsonb(n + 1)), updated_at = now() where id = v_id;
  return jsonb_build_object('ok', true, 'picks', n + 1);
end $$;
revoke all on function public.nb_set_color(text, text) from public;
grant execute on function public.nb_set_color(text, text) to anon, authenticated;
