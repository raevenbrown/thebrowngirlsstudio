-- The AI Lab: Saturday class bookings + discount codes (applied to Supabase Dec 3, 2026)
-- Visitors can only CALL book_class() and check_promo(). They cannot read or edit any table.

create table if not exists public.class_promos (
  code text primary key,
  free_classes int not null check (free_classes between 0 and 4),
  label text,
  active boolean not null default true
);

create table if not exists public.class_bookings (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  parent_name text not null check (length(parent_name) between 2 and 120),
  parent_email text not null check (length(parent_email) <= 200 and parent_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  parent_phone text check (length(parent_phone) <= 30),
  student_name text not null check (length(student_name) between 2 and 120),
  student_grade text check (length(student_grade) <= 20),
  format text not null check (format in ('in_person','online')),
  promo_code text references public.class_promos(code),
  free_classes int not null default 0,
  class_dates date[] not null check (cardinality(class_dates) between 1 and 20),
  status text not null default 'new',   -- new -> invoiced -> paid (or cancelled)
  cohort text not null default 'Cohort 1'
);

alter table public.class_promos   enable row level security;
alter table public.class_bookings enable row level security;
-- No policies on purpose: the public key can't select/insert/update/delete either table directly.
revoke all on public.class_promos, public.class_bookings from anon, authenticated;

insert into public.class_promos (code, free_classes, label) values
  ('INSPIHER',   1, 'InspiHER families: 1 free class'),
  ('INSPIHER10', 2, 'InspiHER Dec 2, 10 AM class: 2 free classes')
on conflict (code) do nothing;

-- How many free classes a code gives (0 if the code isn't real or is turned off)
create or replace function public.check_promo(p_code text)
returns int language sql security definer set search_path = public stable as $$
  select coalesce((select free_classes from class_promos
                   where code = upper(trim(p_code)) and active), 0);
$$;

-- Save a booking. The free classes come from the code table, never from the browser.
create or replace function public.book_class(
  p_parent_name text, p_parent_email text, p_parent_phone text,
  p_student_name text, p_student_grade text, p_format text, p_promo text, p_dates date[])
returns int language plpgsql security definer set search_path = public as $$
declare v_code text := nullif(upper(trim(coalesce(p_promo,''))), ''); v_free int := 0;
  v_full date;
begin
  if (select count(*) from class_bookings where cohort = 'Cohort 1' and status <> 'cancelled') >= 20 then
    raise exception 'COHORT_FULL';
  end if;
  select d into v_full from unnest(p_dates) d
   where (select count(*) from class_bookings b where d = any(b.class_dates) and b.status <> 'cancelled') >= 20
   limit 1;
  if v_full is not null then raise exception 'FULL:%', v_full; end if;
  if v_code is not null then
    select free_classes into v_free from class_promos where code = v_code and active;
    if v_free is null then v_code := null; v_free := 0; end if;
  end if;
  insert into class_bookings(parent_name, parent_email, parent_phone, student_name,
                             student_grade, format, promo_code, free_classes, class_dates)
  values (trim(p_parent_name), lower(trim(p_parent_email)), trim(p_parent_phone),
          trim(p_student_name), trim(p_student_grade), p_format, v_code, v_free,
          (select array_agg(distinct x order by x) from unnest(p_dates) x
            where extract(dow from x) = 6 and x between date '2026-12-12' and date '2027-03-27'
              and x not in (date '2026-12-26', date '2027-01-02', date '2027-03-27')));
  return v_free;
end $$;

revoke all on function public.check_promo(text) from public;
revoke all on function public.book_class(text,text,text,text,text,text,text,date[]) from public;
grant execute on function public.check_promo(text) to anon;
grant execute on function public.book_class(text,text,text,text,text,text,text,date[]) to anon;

-- Seats left in Cohort 1 (20 seats). Returns a number only, never names.
create or replace function public.seats_left()
returns int language sql security definer set search_path = public stable as $$
  select greatest(0, 20 - (select count(*)::int from class_bookings where cohort = 'Cohort 1' and status <> 'cancelled'));
$$;
revoke all on function public.seats_left() from public;
grant execute on function public.seats_left() to anon;

-- Dec 3 (later): "both" format + early-bird flag (full Cohort 1 booked before Dec 12 class = $75 off; Raeven applies it on the invoice)
alter table public.class_bookings drop constraint if exists class_bookings_format_check;
alter table public.class_bookings add constraint class_bookings_format_check check (format in ('in_person','online','both'));
alter table public.class_bookings add column if not exists early_bird boolean not null default false;
-- book_class() replaced: only Cohort 1 Saturdays are kept, and early_bird = (now() < 2026-12-12 00:00 ET) and all 13 Saturdays booked.

-- Dec 3 (latest): early-bird is now a CODE. class_promos gained amount_off, valid_until, needs_full_cohort.
-- EARLYBIRD12 = $75 off, valid until 2026-12-12 00:00 ET, needs all 13 Saturdays; stacks with a free-class code.
-- check_early(code) returns the $ off; book_class(..., p_dates, p_early) stores early_code + amount_off.
-- Session codes: INSPIHER10AM (2 free), INSPIHER11AM, INSPIHER68, INSPIHER912 (1 free); INSPIHER / INSPIHER10 still active.

-- Dec 4: book_class now RETURNS the new booking id (bigint). Added columns stripe_session_id, amount_due_cents.
-- Edge Function `create-checkout` (verify_jwt off; checks booking id + matching parent email) computes the exact amount
-- server-side and creates a Stripe Checkout Session. Needs Supabase secret STRIPE_SECRET_KEY (restricted key, Checkout Sessions: write).
-- If the secret is missing or Stripe errors, the page falls back to the static Payment Link (quantity typed by parent).
