-- Applied Nov 30, 2026 (migration: class_showcase_snapshot)
-- Approve in the pipeline gallery -> frozen copy of the site goes to the public showcase page.
alter table public.class_codes add column if not exists showcase_event text default 'inspiher-2026' check (showcase_event is null or showcase_event ~ '^[a-z0-9-]{3,40}$');
update public.class_codes set showcase_event = 'inspiher-2026' where showcase_event is null;
alter table public.class_sites add column if not exists showcase_html text, add column if not exists showcase_at timestamptz;

create or replace function public.class_sites_showcase_snapshot() returns trigger
language plpgsql set search_path = public as $$
begin
  if new.approved and (not coalesce(old.approved,false) or new.showcase_html is null) then
    new.showcase_html := new.page_html;
    new.showcase_at := now();
  elsif not new.approved then
    new.showcase_html := null;
    new.showcase_at := null;
  end if;
  return new;
end $$;

drop trigger if exists class_sites_showcase_snapshot on public.class_sites;
create trigger class_sites_showcase_snapshot before update of approved on public.class_sites
  for each row execute function public.class_sites_showcase_snapshot();

-- Public read: approved sites only, first name only, never the site code.
create or replace function public.get_class_showcase(p_event text)
returns table(id bigint, grade text, first_name text, title text, page_html text, approved_at timestamptz)
language sql stable security definer set search_path = public as $$
  select s.id, s.grade, split_part(trim(s.group_name), ' ', 1), s.title, s.showcase_html, s.showcase_at
  from class_sites s join class_codes c on c.code = s.class_code
  where s.approved and s.showcase_html is not null and c.showcase_event = lower(trim(p_event))
  order by s.showcase_at desc limit 200;
$$;
revoke all on function public.get_class_showcase(text) from public;
grant execute on function public.get_class_showcase(text) to anon, authenticated;

-- NEXT SCHOOL: before its class, set its codes to a new event, e.g.
-- update class_codes set showcase_event = 'school-name-2027' where code in ('ABC1','ABC2');
-- then copy inspiher-showcase.html, change EVENT and the text, and add a card on showcase.html.
