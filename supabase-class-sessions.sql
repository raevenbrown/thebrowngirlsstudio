-- AI Lab: one class code per SESSION with a list of allowed grades (Nov 28, 2026).
-- Was: class_codes.grade (one grade per code). Now: class_codes.grades text[].
-- The student picks a grade from the allowed list; the server rejects anything else.
-- Once a site is saved its grade never changes (updates ignore p_grade).

alter table class_codes add column grades text[] not null default '{}';
update class_codes set grades = array[grade];
alter table class_codes drop constraint class_codes_grade_check;
alter table class_codes drop column grade;
alter table class_codes alter column grades drop default;
alter table class_codes add constraint class_codes_grades_check
  check (cardinality(grades) between 1 and 3 and grades <@ array['5th Grade','6–8','9–12']::text[]);

-- Lab numbers: each group gets Lab 1, 2, 3... inside its class code, so the
-- teacher can call "Lab 2" and walk over. No last names needed.
alter table class_sites add column lab_no int;
alter table class_sites add constraint class_sites_lab_unique unique (class_code, lab_no);

-- ZERO-DOWNTIME: the old live Studio keeps calling check_class_code (returns
-- one grade). The new Studio calls check_class_session (returns the list).
-- Both work at the same time, so there is no broken window during rollout.
create or replace function check_class_code(p_code text)
returns text language sql stable security definer set search_path = public as $$
  select grades[1] from class_codes where code = upper(trim(p_code)) and active;
$$;
create function check_class_session(p_code text)
returns text[] language sql stable security definer set search_path = public as $$
  select grades from class_codes where code = upper(trim(p_code)) and active;
$$;
revoke all on function check_class_session(text) from public;
grant execute on function check_class_session(text) to anon, authenticated, service_role;

create or replace function save_class_site(p_site_code text, p_class_code text, p_grade text, p_group_name text, p_title text, p_html text, p_state jsonb)
returns text language plpgsql security definer set search_path = public as $$
declare v_code text; v_grades text[]; v_lab int; v_alpha text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; i int;
begin
  -- Existing site: update content only. Grade stays locked to what was picked first.
  if nullif(trim(coalesce(p_site_code,'')),'') is not null then
    update class_sites s set title = p_title, page_html = coalesce(p_html,''), state = coalesce(p_state,'{}'::jsonb), updated_at = now()
      from class_codes c
      where s.site_code = upper(trim(p_site_code)) and c.code = s.class_code and c.active
      returning s.site_code into v_code;
    if v_code is null then raise exception 'site code not found or class is closed'; end if;
    return v_code;
  end if;
  select grades into v_grades from class_codes where code = upper(trim(coalesce(p_class_code,''))) and active;
  if v_grades is null then raise exception 'class code not open'; end if;
  if p_grade is null or not (p_grade = any(v_grades)) then raise exception 'grade not allowed in this class'; end if;
  perform pg_advisory_xact_lock(hashtext('lab:' || upper(trim(p_class_code))));
  select coalesce(max(lab_no), 0) + 1 into v_lab from class_sites where class_code = upper(trim(p_class_code));
  loop
    v_code := '';
    for i in 1..6 loop v_code := v_code || substr(v_alpha, 1 + floor(random()*32)::int, 1); end loop;
    exit when not exists (select 1 from class_sites where site_code = v_code);
  end loop;
  insert into class_sites (class_code, grade, lab_no, group_name, site_code, title, page_html, state)
    values (upper(trim(p_class_code)), p_grade, v_lab, trim(coalesce(p_group_name,'')), v_code, p_title, coalesce(p_html,''), coalesce(p_state,'{}'::jsonb));
  return v_code;
end $$;

-- Student's own Lab number + whether their hand is up (code-gated, like the others).
create function get_class_status(p_site_code text)
returns table(lab_no int, needs_help boolean) language sql stable security definer set search_path = public as $$
  select s.lab_no, s.needs_help from class_sites s where s.site_code = upper(trim(p_site_code));
$$;
revoke all on function get_class_status(text) from public;
grant execute on function get_class_status(text) to anon, authenticated, service_role;
