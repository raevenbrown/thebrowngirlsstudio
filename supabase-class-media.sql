-- Saturday class media: private videos, one folder per student (asked by Raeven, Dec 19, 2026).
-- Families see NOTHING by default. A clip shows on a student's profile only while on_profile_at is set, and only the owner can set it.
alter table public.marketing_posts
  add column if not exists student_id bigint references public.student_profiles(id) on delete set null,
  add column if not exists audience text check (audience in ('parents','social')),
  add column if not exists media_path text unique,
  add column if not exists media_mime text,
  add column if not exists on_profile_at timestamptz,
  add column if not exists reviewed_at timestamptz;
alter table public.marketing_posts add constraint marketing_posts_profile_needs_video
  check (on_profile_at is null or (media_path is not null and student_id is not null));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('class-media', 'class-media', false, 52428800, array['video/mp4','video/webm','video/quicktime']) on conflict (id) do nothing;
create policy "owner watches class media" on storage.objects for select to authenticated using (bucket_id = 'class-media' and (select public.nb__owner()));
create policy "owner adds class media" on storage.objects for insert to authenticated
  with check (bucket_id = 'class-media' and (select public.nb__owner()) and name ~ '^[0-9]+/[0-9a-f-]{36}\.(mp4|webm|mov)$');
create policy "owner deletes class media" on storage.objects for delete to authenticated using (bucket_id = 'class-media' and (select public.nb__owner()));

-- One-clip passes for the student profile. Only a hash is kept; a pass ends after 10 minutes. No browser access to this table.
create table if not exists public.nb_media_tickets (
  ticket_hash text primary key,
  post_id bigint not null references public.marketing_posts(id) on delete cascade,
  expires_at timestamptz not null default now() + interval '10 minutes');
alter table public.nb_media_tickets enable row level security;
revoke all on public.nb_media_tickets from anon, authenticated;

-- What the Media tab lists: only this student's clips that are switched on. No file paths, captions or notes.
create or replace function public.nb_media(p_code text) returns jsonb
language plpgsql security definer set search_path to 'public' as $f$
declare v_id bigint := nb__student(p_code);
begin
  if v_id is null or v_id < 0 then return nb__err(v_id); end if;
  return jsonb_build_object('ok', true, 'clips', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'title', title, 'at', on_profile_at, 'reviewed_at', reviewed_at) order by on_profile_at desc)
    from marketing_posts where student_id = v_id and on_profile_at is not null), '[]'::jsonb));
end $f$;

create or replace function public.nb_media_pass(p_code text, p_id bigint) returns jsonb
language plpgsql security definer set search_path to 'public' as $f$
declare v_id bigint := nb__student(p_code); t text;
begin
  if v_id is null or v_id < 0 then return nb__err(v_id); end if;
  if not exists (select 1 from marketing_posts where id = p_id and student_id = v_id and on_profile_at is not null) then
    return jsonb_build_object('ok', false, 'error', 'not_shared'); end if;
  t := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
  delete from nb_media_tickets where expires_at < now();
  insert into nb_media_tickets(ticket_hash, post_id) values (encode(sha256(convert_to(t, 'UTF8')), 'hex'), p_id);
  return jsonb_build_object('ok', true, 'pass', t);
end $f$;

create or replace function public.nb_media_reviewed(p_code text, p_id bigint) returns jsonb
language plpgsql security definer set search_path to 'public' as $f$
declare v_id bigint := nb__student(p_code); v_at timestamptz;
begin
  if v_id is null or v_id < 0 then return nb__err(v_id); end if;
  update marketing_posts set reviewed_at = coalesce(reviewed_at, now()) where id = p_id and student_id = v_id and on_profile_at is not null returning reviewed_at into v_at;
  if v_at is null then return jsonb_build_object('ok', false, 'error', 'not_shared'); end if;
  return jsonb_build_object('ok', true, 'reviewed_at', v_at);
end $f$;

-- Used only by the class-media server function. Checks again that the clip is still switched on.
create or replace function public.nb__media_path(p_pass text) returns text
language sql stable security definer set search_path to 'public' as $f$
  select p.media_path from nb_media_tickets t join marketing_posts p on p.id = t.post_id
  where t.ticket_hash = encode(sha256(convert_to(p_pass, 'UTF8')), 'hex') and t.expires_at > now() and p.on_profile_at is not null $f$;

revoke all on function public.nb_media(text), public.nb_media_pass(text, bigint), public.nb_media_reviewed(text, bigint), public.nb__media_path(text) from public, anon, authenticated;
grant execute on function public.nb_media(text), public.nb_media_pass(text, bigint), public.nb_media_reviewed(text, bigint) to anon, authenticated;
grant execute on function public.nb__media_path(text) to service_role;

-- Dec 19, 2026 (later): which part of the story a clip or post tells
alter table public.marketing_posts add column if not exists story text check (story in ('hook','lesson','proof','heart'));

-- Dec 19, 2026 (later): one-time passes so Claude can load edited class videos for Raeven.
-- Table class_media_upload_passes (RLS on, no browser access): hash of the pass, the one file path it may add, 30-minute expiry, used once.
-- nb__upload_slot(pass): server only. The class-media-upload function trades a pass for a single upload link. It cannot read, replace or delete videos.

-- Dec 19, 2026 (fix): the signed-in role must be able to run the owner check that these rules use.
grant execute on function public.nb__owner() to authenticated;

-- Dec 19, 2026: post calendar. Planned date, kind, hashtags and private pictures for each post (asked by Raeven).
alter table public.marketing_posts
  add column if not exists plan_on date,
  add column if not exists kind text check (kind in ('photo','video','carousel')),
  add column if not exists hashtags text,
  add column if not exists pics text[];
update storage.buckets set allowed_mime_types = array['video/mp4','video/webm','video/quicktime','image/png','image/jpeg'] where id = 'class-media';
alter policy "owner adds class media" on storage.objects with check (bucket_id = 'class-media' and (select nb__owner()) and name ~ '^([0-9]+|art)/[0-9a-f-]{36}\.(mp4|webm|mov|png|jpg)$');
-- class_media_upload_passes_path_check now allows the same names.
