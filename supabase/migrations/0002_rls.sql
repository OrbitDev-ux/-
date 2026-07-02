-- ============================================================
-- StudyHub — Row Level Security 정책 전체
--
-- 패턴: DROP POLICY IF EXISTS → CREATE POLICY
-- 이렇게 해야 재실행 시 "policy already exists" 오류가 없음.
--
-- 설계 원칙:
--   - 사용자 데이터: owner_id = auth.uid() 기반 소유자만 접근
--   - 공개 읽기 테이블: for select using (true)
--   - 관리자 전용 테이블: 정책을 아예 두지 않음 (service role만 접근)
-- ============================================================

-- ──────────────────────────────────────────────────────────────
-- RLS 활성화
-- ──────────────────────────────────────────────────────────────
alter table public.profiles             enable row level security;
alter table public.subjects             enable row level security;
alter table public.todos                enable row level security;
alter table public.exams                enable row level security;
alter table public.calendar_events      enable row level security;
alter table public.notes                enable row level security;
alter table public.files                enable row level security;
alter table public.quick_memos          enable row level security;
alter table public.admin_users          enable row level security;
alter table public.system_settings      enable row level security;
alter table public.feature_flags        enable row level security;
alter table public.kill_switches        enable row level security;
alter table public.whitelist_entries    enable row level security;
alter table public.broadcasts           enable row level security;
alter table public.maintenance_schedules enable row level security;
alter table public.admin_audit_logs     enable row level security;
alter table public.login_attempts       enable row level security;

-- ──────────────────────────────────────────────────────────────
-- profiles
-- ──────────────────────────────────────────────────────────────
drop policy if exists "profiles_select_own" on public.profiles;
drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id);

-- ──────────────────────────────────────────────────────────────
-- subjects
-- ──────────────────────────────────────────────────────────────
drop policy if exists "subjects_select_own" on public.subjects;
drop policy if exists "subjects_insert_own" on public.subjects;
drop policy if exists "subjects_update_own" on public.subjects;
drop policy if exists "subjects_delete_own" on public.subjects;
create policy "subjects_select_own" on public.subjects
  for select using (auth.uid() = owner_id);
create policy "subjects_insert_own" on public.subjects
  for insert with check (auth.uid() = owner_id);
create policy "subjects_update_own" on public.subjects
  for update using (auth.uid() = owner_id);
create policy "subjects_delete_own" on public.subjects
  for delete using (auth.uid() = owner_id);

-- ──────────────────────────────────────────────────────────────
-- todos
-- ──────────────────────────────────────────────────────────────
drop policy if exists "todos_select_own" on public.todos;
drop policy if exists "todos_insert_own" on public.todos;
drop policy if exists "todos_update_own" on public.todos;
drop policy if exists "todos_delete_own" on public.todos;
create policy "todos_select_own" on public.todos
  for select using (auth.uid() = owner_id);
create policy "todos_insert_own" on public.todos
  for insert with check (auth.uid() = owner_id);
create policy "todos_update_own" on public.todos
  for update using (auth.uid() = owner_id);
create policy "todos_delete_own" on public.todos
  for delete using (auth.uid() = owner_id);

-- ──────────────────────────────────────────────────────────────
-- exams
-- ──────────────────────────────────────────────────────────────
drop policy if exists "exams_select_own" on public.exams;
drop policy if exists "exams_insert_own" on public.exams;
drop policy if exists "exams_update_own" on public.exams;
drop policy if exists "exams_delete_own" on public.exams;
create policy "exams_select_own" on public.exams
  for select using (auth.uid() = owner_id);
create policy "exams_insert_own" on public.exams
  for insert with check (auth.uid() = owner_id);
create policy "exams_update_own" on public.exams
  for update using (auth.uid() = owner_id);
create policy "exams_delete_own" on public.exams
  for delete using (auth.uid() = owner_id);

-- ──────────────────────────────────────────────────────────────
-- calendar_events
-- ──────────────────────────────────────────────────────────────
drop policy if exists "calendar_events_select_own" on public.calendar_events;
drop policy if exists "calendar_events_insert_own" on public.calendar_events;
drop policy if exists "calendar_events_update_own" on public.calendar_events;
drop policy if exists "calendar_events_delete_own" on public.calendar_events;
create policy "calendar_events_select_own" on public.calendar_events
  for select using (auth.uid() = owner_id);
create policy "calendar_events_insert_own" on public.calendar_events
  for insert with check (auth.uid() = owner_id);
create policy "calendar_events_update_own" on public.calendar_events
  for update using (auth.uid() = owner_id);
create policy "calendar_events_delete_own" on public.calendar_events
  for delete using (auth.uid() = owner_id);

-- ──────────────────────────────────────────────────────────────
-- notes
-- ──────────────────────────────────────────────────────────────
drop policy if exists "notes_select_own" on public.notes;
drop policy if exists "notes_insert_own" on public.notes;
drop policy if exists "notes_update_own" on public.notes;
drop policy if exists "notes_delete_own" on public.notes;
create policy "notes_select_own" on public.notes
  for select using (auth.uid() = owner_id);
create policy "notes_insert_own" on public.notes
  for insert with check (auth.uid() = owner_id);
create policy "notes_update_own" on public.notes
  for update using (auth.uid() = owner_id);
create policy "notes_delete_own" on public.notes
  for delete using (auth.uid() = owner_id);

-- ──────────────────────────────────────────────────────────────
-- files
-- ──────────────────────────────────────────────────────────────
drop policy if exists "files_select_own" on public.files;
drop policy if exists "files_insert_own" on public.files;
drop policy if exists "files_delete_own" on public.files;
create policy "files_select_own" on public.files
  for select using (auth.uid() = owner_id);
create policy "files_insert_own" on public.files
  for insert with check (auth.uid() = owner_id);
create policy "files_delete_own" on public.files
  for delete using (auth.uid() = owner_id);

-- ──────────────────────────────────────────────────────────────
-- quick_memos
-- ──────────────────────────────────────────────────────────────
drop policy if exists "quick_memos_select_own"  on public.quick_memos;
drop policy if exists "quick_memos_upsert_own"  on public.quick_memos;
drop policy if exists "quick_memos_update_own"  on public.quick_memos;
create policy "quick_memos_select_own" on public.quick_memos
  for select using (auth.uid() = owner_id);
create policy "quick_memos_upsert_own" on public.quick_memos
  for insert with check (auth.uid() = owner_id);
create policy "quick_memos_update_own" on public.quick_memos
  for update using (auth.uid() = owner_id);

-- ──────────────────────────────────────────────────────────────
-- admin_users, whitelist_entries, admin_audit_logs, login_attempts
-- → 정책 없음: service role(SUPABASE_SERVICE_ROLE_KEY)만 접근 가능
-- ──────────────────────────────────────────────────────────────

-- ──────────────────────────────────────────────────────────────
-- system_settings — 미들웨어가 anon으로도 읽어야 하므로 공개 select
-- ──────────────────────────────────────────────────────────────
drop policy if exists "system_settings_select_all" on public.system_settings;
create policy "system_settings_select_all" on public.system_settings
  for select using (true);

-- ──────────────────────────────────────────────────────────────
-- feature_flags — 클라이언트에서도 읽을 수 있도록 공개 select
-- ──────────────────────────────────────────────────────────────
drop policy if exists "feature_flags_select_all" on public.feature_flags;
create policy "feature_flags_select_all" on public.feature_flags
  for select using (true);

-- ──────────────────────────────────────────────────────────────
-- kill_switches — 클라이언트에서도 읽을 수 있도록 공개 select
-- ──────────────────────────────────────────────────────────────
drop policy if exists "kill_switches_select_all" on public.kill_switches;
create policy "kill_switches_select_all" on public.kill_switches
  for select using (true);

-- ──────────────────────────────────────────────────────────────
-- broadcasts — 모든 인증 사용자가 읽을 수 있음
-- ──────────────────────────────────────────────────────────────
drop policy if exists "broadcasts_select_all" on public.broadcasts;
create policy "broadcasts_select_all" on public.broadcasts
  for select using (true);

-- ──────────────────────────────────────────────────────────────
-- maintenance_schedules — 미들웨어가 읽어야 하므로 공개 select
-- ──────────────────────────────────────────────────────────────
drop policy if exists "maintenance_schedules_select_all" on public.maintenance_schedules;
create policy "maintenance_schedules_select_all" on public.maintenance_schedules
  for select using (true);
