-- Consent records for Saturday AI Lab bookings.
-- One row per booking form submission: what the parent checked, and when.
-- Kept separate from class_bookings so it can never block a seat or a payment.
create table if not exists public.class_consents (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  parent_name text,
  parent_email text not null,
  student_name text not null,
  final_sale boolean not null default false,
  ai_consent boolean not null default false,
  research_consent boolean not null default false,
  form_version text
);
alter table public.class_consents enable row level security;
-- No public read or write policies: the browser can only add rows through the function below.

create or replace function public.record_consent(
  p_parent_name text, p_parent_email text, p_student_name text,
  p_final_sale boolean, p_ai_consent boolean, p_research_consent boolean, p_form_version text)
returns void language sql security definer set search_path = public as $$
  insert into class_consents(parent_name, parent_email, student_name,
                             final_sale, ai_consent, research_consent, form_version)
  values (left(trim(p_parent_name),120), lower(left(trim(p_parent_email),200)),
          left(trim(p_student_name),120), coalesce(p_final_sale,false),
          coalesce(p_ai_consent,false), coalesce(p_research_consent,false),
          left(p_form_version,40));
$$;
revoke all on function public.record_consent(text,text,text,boolean,boolean,boolean,text) from public;
grant execute on function public.record_consent(text,text,text,boolean,boolean,boolean,text) to anon;
