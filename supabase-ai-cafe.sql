-- AI Café Tycoon (Dec 7, 2026) — already applied to the live project as migration "ai_cafe_game_progress".
-- Kept here as a record. Students never read tables: the game only calls game_join / game_save with their 6-letter code.
alter table public.student_profiles
  add column if not exists game_code text unique check (game_code ~ '^[A-HJ-NP-Z2-9]{6}$'),
  add column if not exists game_progress jsonb not null default '{}'::jsonb check (pg_column_size(game_progress) <= 40000),
  add column if not exists game_updated_at timestamptz;
-- owner-only policies on student_profiles and monthly_checkins (uid 0963ed31-…)
-- new_game_code(): authenticated only. game_join(code) -> {first_name, level, progress}. game_save(code, progress) -> boolean.
