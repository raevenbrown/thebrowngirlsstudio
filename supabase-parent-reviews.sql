-- Dec 11, 2026: Parent Portal review card (Raeven approved "B").
-- One function the notebook calls when a grown-up answers a review in the Parent Portal.
--   p_review = 'day1'      -> Day 1 review (expected / coming_back / note)
--   p_review = 'YYYY-MM'   -> monthly review (rating 1-5 / setup / setup_why / refer / better)
-- It does two things:
--   1. Saves the full answers to monthly_checkins (same table the pipeline reads), month = this month 'YYYY-MM'
--      (the table only accepts 'YYYY-MM'; the type and review key go inside parent_answers).
--   2. Keeps a small copy in the student's roadmap.parent_reviews[p_review] = {at, rating?, stage?}
--      so the Portal knows it's answered on every device and can draw the "over time" row.
--      (NOT roadmap.reviews: that key already holds Mrs. Brown's card checks from nb_t_review_note.)
-- Parent name/email come from the student's record, so the card never asks for them.
-- Sample student (is_demo): can re-answer, nothing goes to monthly_checkins.
-- No table changes. Nothing is deleted.

create or replace function public.nb_save_review(p_code text, p_review text, p_answers jsonb)
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  v_id bigint := nb__student(p_code);
  p student_profiles%rowtype;
  a jsonb := coalesce(p_answers, '{}'::jsonb);
  clean jsonb; keep jsonb; rating int; why jsonb;
  this_month text := to_char(now() at time zone 'America/New_York', 'YYYY-MM');
begin
  if v_id is null or v_id < 0 then return nb__err(v_id); end if;
  if coalesce(p_review, '') !~ '^(day1|20[0-9]{2}-(0[1-9]|1[0-2]))$' then return jsonb_build_object('ok', false, 'error', 'bad_review'); end if;
  if p_review <> 'day1' and p_review > this_month then return jsonb_build_object('ok', false, 'error', 'bad_review'); end if;
  if pg_column_size(a) > 4000 then return jsonb_build_object('ok', false, 'error', 'too_long'); end if;
  select * into p from student_profiles where id = v_id;
  if (p.roadmap #> array['parent_reviews', p_review]) is not null and not coalesce(p.is_demo, false) then
    return jsonb_build_object('ok', false, 'error', 'already');
  end if;

  if p_review = 'day1' then
    if coalesce(a->>'expected', '') not in ('better', 'same', 'not') or coalesce(a->>'coming_back', '') not in ('booked', 'booking', 'maybe', 'no') then
      return jsonb_build_object('ok', false, 'error', 'missing');
    end if;
    clean := jsonb_build_object('type', 'day1', 'review', 'day1', 'expected', a->>'expected', 'coming_back', a->>'coming_back',
                                'note', nullif(left(trim(coalesce(a->>'note', '')), 500), ''), 'via', 'notebook');
    keep := jsonb_build_object('at', now());
  else
    rating := case when coalesce(a->>'rating', '') ~ '^[1-5]$' then (a->>'rating')::int end;
    if rating is null or coalesce(a->>'setup', '') not in ('smooth', 'hiccups', 'hard') then
      return jsonb_build_object('ok', false, 'error', 'missing');
    end if;
    select coalesce(jsonb_agg(x), '[]'::jsonb) into why
      from jsonb_array_elements_text(case when jsonb_typeof(a->'setup_why') = 'array' then a->'setup_why' else '[]'::jsonb end) x
     where x in ('time', 'location', 'tech', 'cost');
    clean := jsonb_build_object('type', 'monthly', 'review', p_review, 'stage', coalesce(nullif(left(a->>'stage', 20), ''), 'new'),
                                'rating', rating, 'setup', a->>'setup', 'setup_why', why,
                                'refer', case when rating >= 4 and a->>'refer' in ('yes', 'later') then a->>'refer' end,
                                'better', case when rating <= 3 then nullif(left(trim(coalesce(a->>'better', '')), 500), '') end,
                                'via', 'notebook');
    keep := jsonb_build_object('at', now(), 'rating', rating, 'stage', clean->>'stage');
  end if;

  if not coalesce(p.is_demo, false) then
    insert into monthly_checkins(profile_id, student_name, parent_email, month, student_answers, parent_answers)
    values (v_id, left(coalesce(nullif(trim(p.student_name), ''), 'Student'), 80), lower(left(coalesce(p.parent_email, ''), 200)), this_month, '{}'::jsonb, clean);
  end if;

  update student_profiles
     set roadmap = jsonb_set(jsonb_set(coalesce(roadmap, '{}'::jsonb), '{parent_reviews}', coalesce(roadmap->'parent_reviews', '{}'::jsonb)),
                             array['parent_reviews', p_review], keep),
         updated_at = now()
   where id = v_id;
  return jsonb_build_object('ok', true, 'review', p_review, 'saved', keep);
end $function$;

revoke all on function public.nb_save_review(text, text, jsonb) from public;
grant execute on function public.nb_save_review(text, text, jsonb) to anon, authenticated;
