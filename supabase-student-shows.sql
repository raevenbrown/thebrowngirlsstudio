-- Record of migration student_shows_private_recordings, applied Dec 18, 2026 (project qlgnstoesdzmkcmyaqyw).
-- Table student_shows (owner only, RLS) + private bucket student-shows (50 MB, mp4/webm).
-- nb_show_start(code, lesson, mime, bytes, secs, promo, grown-up name, consent text): refuses without consent, returns a one-time file path.
-- Storage insert policy: anon may add ONLY that path, within 30 minutes (nb__show_slot). nothing else. No public read.
-- nb_show_done(code, id): marks it saved once the file is really there.
-- Owner (nb__owner) can watch and delete in the pipeline: Saturday AI Lab > Session > student card > Show recordings.

-- Dec 18, 2026 (later): blurred, stacked copy for posting
alter table public.student_shows add column blur_path text unique, add column blur_mime text check (blur_mime in ('video/mp4','video/webm')), add column blur_at timestamptz;
create policy "owner adds blurred copies" on storage.objects for insert to authenticated
  with check (bucket_id = 'student-shows' and (select public.nb__owner()) and name ~ '^[0-9]+/[0-9a-f-]{36}-blurred-[0-9]+\.(mp4|webm)$');
-- Student check-off: roadmap.check_ask holds pending items. See function nb_check_ask; nb_t_toggle 'check' clears the pending mark.
