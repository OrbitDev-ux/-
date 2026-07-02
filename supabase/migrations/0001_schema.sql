-- ============================================================
-- StudyHub — 전체 스키마 (v1 + Admin System Module)
--
-- 실행 순서 보장 원칙:
--   1. Extension (필요 시)
--   2. 공용 함수 (set_updated_at) — 트리거보다 반드시 먼저
--   3. 핵심 사용자 테이블 (profiles, subjects, ...)
--   4. 관리 테이블 (admin_users, system_settings, ...)
--   5. 트리거 함수 + 트리거
--   6. Seed 데이터 (feature_flags, kill_switches 초기값)
--
-- Idempotent 보장:
--   - CREATE TABLE IF NOT EXISTS
--   - CREATE OR REPLACE FUNCTION
--   - CREATE INDEX IF NOT EXISTS
--   - DROP TRIGGER IF EXISTS → CREATE TRIGGER
--   - 정책: DROP POLICY IF EXISTS → CREATE POLICY
--   - Seed: INSERT ... ON CONFLICT DO NOTHING
--
-- Supabase 빈 프로젝트 가정:
--   - auth.users, storage.buckets, storage.objects 스키마는 Supabase가 제공
--   - gen_random_uuid()는 PostgreSQL 13+에서 pgcrypto 없이 기본 제공
-- ============================================================

-- ──────────────────────────────────────────────────────────────
-- STEP 1: 공용 트리거 함수
-- 반드시 모든 CREATE TRIGGER 보다 먼저 와야 합니다.
-- CREATE OR REPLACE 사용 → 재실행 시 오류 없음
-- ──────────────────────────────────────────────────────────────
create or replace function public.set_updated_at()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(
      new.raw_user_meta_data ->> 'display_name',
      split_part(new.email, '@', 1)
    )
  )
  on conflict (id) do nothing; -- 재실행 안전
  return new;
end;
$$;

-- ──────────────────────────────────────────────────────────────
-- STEP 2: 사용자 핵심 테이블
-- ──────────────────────────────────────────────────────────────

create table if not exists public.profiles (
  id          uuid        primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url  text,
  theme       text        not null default 'system'
                          check (theme in ('light', 'dark', 'system')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists public.subjects (
  id         uuid        primary key default gen_random_uuid(),
  owner_id   uuid        not null references public.profiles(id) on delete cascade,
  name       text        not null check (char_length(name) between 1 and 50),
  color      text        not null default '#6366f1',
  created_at timestamptz not null default now()
);
create index if not exists subjects_owner_id_idx on public.subjects(owner_id);

create table if not exists public.todos (
  id           uuid        primary key default gen_random_uuid(),
  owner_id     uuid        not null references public.profiles(id) on delete cascade,
  subject_id   uuid        references public.subjects(id) on delete set null,
  title        text        not null check (char_length(title) between 1 and 200),
  priority     smallint    not null default 2 check (priority in (1, 2, 3)),
  due_date     date,
  is_completed boolean     not null default false,
  created_at   timestamptz not null default now()
);
create index if not exists todos_owner_due_idx      on public.todos(owner_id, due_date);
create index if not exists todos_owner_complete_idx on public.todos(owner_id, is_completed);

create table if not exists public.exams (
  id         uuid        primary key default gen_random_uuid(),
  owner_id   uuid        not null references public.profiles(id) on delete cascade,
  subject_id uuid        references public.subjects(id) on delete set null,
  title      text        not null check (char_length(title) between 1 and 200),
  exam_date  date        not null,
  created_at timestamptz not null default now()
);
create index if not exists exams_owner_date_idx on public.exams(owner_id, exam_date);

create table if not exists public.calendar_events (
  id         uuid        primary key default gen_random_uuid(),
  owner_id   uuid        not null references public.profiles(id) on delete cascade,
  title      text        not null check (char_length(title) between 1 and 200),
  start_at   timestamptz not null,
  end_at     timestamptz not null,
  all_day    boolean     not null default false,
  created_at timestamptz not null default now(),
  constraint calendar_events_valid_range check (end_at >= start_at)
);
create index if not exists calendar_events_owner_start_idx on public.calendar_events(owner_id, start_at);

create table if not exists public.notes (
  id         uuid        primary key default gen_random_uuid(),
  owner_id   uuid        not null references public.profiles(id) on delete cascade,
  subject_id uuid        references public.subjects(id) on delete set null,
  title      text        not null default '제목 없음' check (char_length(title) <= 200),
  content_md text        not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists notes_owner_updated_idx on public.notes(owner_id, updated_at desc);

create table if not exists public.files (
  id           uuid        primary key default gen_random_uuid(),
  owner_id     uuid        not null references public.profiles(id) on delete cascade,
  subject_id   uuid        references public.subjects(id) on delete set null,
  storage_path text        not null,
  file_name    text        not null check (char_length(file_name) <= 255),
  mime_type    text        not null,
  -- 25 MB 상한: 서버 액션에서도 동일 값으로 검증
  size_bytes   bigint      not null check (size_bytes > 0 and size_bytes <= 26214400),
  created_at   timestamptz not null default now()
);
create index if not exists files_owner_idx on public.files(owner_id);

-- 대시보드 빠른 메모 (사용자당 1행 싱글톤)
create table if not exists public.quick_memos (
  owner_id   uuid        primary key references public.profiles(id) on delete cascade,
  content    text        not null default '',
  updated_at timestamptz not null default now()
);

-- ──────────────────────────────────────────────────────────────
-- STEP 3: 관리자 & 시스템 테이블
-- ──────────────────────────────────────────────────────────────

-- 관리자 목록 — RLS 정책 없음 = service role 전용
create table if not exists public.admin_users (
  user_id    uuid        primary key references auth.users(id) on delete cascade,
  granted_at timestamptz not null default now()
);

-- 전역 시스템 설정 (싱글톤: id = true 만 허용)
create table if not exists public.system_settings (
  id                              boolean     primary key default true check (id = true),
  -- Maintenance Mode
  maintenance_enabled             boolean     not null default false,
  maintenance_title               text        not null default '서비스 점검 안내',
  maintenance_message             text        not null default '더 나은 서비스를 위해 점검을 진행하고 있습니다.',
  maintenance_estimated_finish    timestamptz,
  maintenance_button_text         text,
  maintenance_button_url          text,
  -- Emergency Shutdown
  emergency_shutdown_enabled      boolean     not null default false,
  -- Whitelist Mode
  whitelist_enabled               boolean     not null default false,
  -- Region Access
  region_access_mode              text        not null default 'disabled'
                                  check (region_access_mode in ('disabled', 'allowlist', 'blocklist')),
  region_list                     text[]      not null default '{}',
  updated_at                      timestamptz not null default now(),
  updated_by                      uuid        references auth.users(id) on delete set null
);
-- 싱글톤 행 초기화 (이미 있으면 무시)
insert into public.system_settings (id) values (true) on conflict (id) do nothing;

-- Feature Flags
create table if not exists public.feature_flags (
  key        text        primary key,
  label      text        not null,
  description text,
  enabled    boolean     not null default true,
  updated_at timestamptz not null default now(),
  updated_by uuid        references auth.users(id) on delete set null
);

-- Kill Switches (Feature Flags와 별개: 장애 긴급 차단용)
create table if not exists public.kill_switches (
  key        text        primary key,
  label      text        not null,
  killed     boolean     not null default false,
  updated_at timestamptz not null default now(),
  updated_by uuid        references auth.users(id) on delete set null
);

-- 베타 테스트 화이트리스트 — RLS 정책 없음 = service role 전용
create table if not exists public.whitelist_entries (
  id         uuid        primary key default gen_random_uuid(),
  email      text        not null unique,
  note       text,
  added_by   uuid        references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists whitelist_entries_email_idx on public.whitelist_entries(email);

-- 전체 공지 (배너 / 팝업)
create table if not exists public.broadcasts (
  id           uuid        primary key default gen_random_uuid(),
  title        text        not null check (char_length(title) between 1 and 100),
  content      text        not null check (char_length(content) <= 2000),
  color        text        not null default 'blue'
                           check (color in ('blue', 'green', 'amber', 'red', 'gray')),
  priority     smallint    not null default 0,
  display_type text        not null default 'banner'
                           check (display_type in ('banner', 'popup')),
  start_at     timestamptz not null default now(),
  end_at       timestamptz,
  is_pinned    boolean     not null default false,
  dismissible  boolean     not null default true,
  created_by   uuid        references auth.users(id) on delete set null,
  created_at   timestamptz not null default now(),
  constraint broadcasts_valid_range check (end_at is null or end_at > start_at)
);
create index if not exists broadcasts_window_idx   on public.broadcasts(start_at, end_at);
create index if not exists broadcasts_priority_idx on public.broadcasts(is_pinned desc, priority desc, created_at desc);

-- 예약 점검
create table if not exists public.maintenance_schedules (
  id          uuid        primary key default gen_random_uuid(),
  title       text        not null check (char_length(title) between 1 and 100),
  message     text        not null check (char_length(message) <= 1000),
  start_at    timestamptz not null,
  end_at      timestamptz not null,
  announce_at timestamptz,
  status      text        not null default 'pending'
              check (status in ('pending', 'active', 'completed', 'cancelled')),
  created_by  uuid        references auth.users(id) on delete set null,
  created_at  timestamptz not null default now(),
  constraint maintenance_schedules_valid_range check (end_at > start_at)
);
create index if not exists maintenance_schedules_window_idx on public.maintenance_schedules(start_at, end_at);

-- 감사 로그 — RLS 정책 없음 = service role 전용
create table if not exists public.admin_audit_logs (
  id             uuid        primary key default gen_random_uuid(),
  admin_id       uuid        references auth.users(id) on delete set null,
  action         text        not null,
  target         text,
  detail         jsonb,
  previous_value jsonb,
  new_value      jsonb,
  success        boolean     not null default true,
  ip_address     text,
  user_agent     text,
  created_at     timestamptz not null default now()
);
create index if not exists audit_logs_created_idx on public.admin_audit_logs(created_at desc);
create index if not exists audit_logs_admin_idx   on public.admin_audit_logs(admin_id);
create index if not exists audit_logs_target_idx  on public.admin_audit_logs(target);

-- 로그인 실패 추적 — RLS 정책 없음 = service role 전용
create table if not exists public.login_attempts (
  id         uuid        primary key default gen_random_uuid(),
  identifier text        not null,
  succeeded  boolean     not null,
  created_at timestamptz not null default now()
);
create index if not exists login_attempts_idx on public.login_attempts(identifier, created_at desc);

-- ──────────────────────────────────────────────────────────────
-- STEP 4: 트리거 등록
-- 패턴: DROP TRIGGER IF EXISTS → CREATE TRIGGER
-- 이렇게 해야 CREATE OR REPLACE FUNCTION 이후에도 충돌 없이 재실행 가능
-- ──────────────────────────────────────────────────────────────

-- profiles updated_at
drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- notes updated_at
drop trigger if exists notes_set_updated_at on public.notes;
create trigger notes_set_updated_at
  before update on public.notes
  for each row execute function public.set_updated_at();

-- quick_memos updated_at
drop trigger if exists quick_memos_set_updated_at on public.quick_memos;
create trigger quick_memos_set_updated_at
  before update on public.quick_memos
  for each row execute function public.set_updated_at();

-- system_settings updated_at
drop trigger if exists system_settings_set_updated_at on public.system_settings;
create trigger system_settings_set_updated_at
  before update on public.system_settings
  for each row execute function public.set_updated_at();

-- feature_flags updated_at
drop trigger if exists feature_flags_set_updated_at on public.feature_flags;
create trigger feature_flags_set_updated_at
  before update on public.feature_flags
  for each row execute function public.set_updated_at();

-- kill_switches updated_at
drop trigger if exists kill_switches_set_updated_at on public.kill_switches;
create trigger kill_switches_set_updated_at
  before update on public.kill_switches
  for each row execute function public.set_updated_at();

-- 신규 사용자 → profiles 자동 생성
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ──────────────────────────────────────────────────────────────
-- STEP 5: Seed 데이터 (ON CONFLICT DO NOTHING → 재실행 안전)
-- ──────────────────────────────────────────────────────────────

insert into public.feature_flags (key, label, description) values
  ('ai_summary',   'AI 요약',        'AI 기반 노트 요약 기능'),
  ('study_groups', '그룹 스터디',     '스터디 그룹 기능 (장기 로드맵)'),
  ('pomodoro',     '뽀모도로 타이머', '집중 타이머 기능'),
  ('community',    '커뮤니티',        '학교 커뮤니티 기능 (장기 로드맵)'),
  ('chat',         '실시간 채팅',     '실시간 채팅 기능 (장기 로드맵)'),
  ('notes',        '노트',            'Markdown 노트 기능'),
  ('calendar',     '캘린더',          '캘린더 기능'),
  ('todo',         '할 일',           '할 일 관리 기능')
on conflict (key) do nothing;

insert into public.kill_switches (key, label) values
  ('upload',    '파일 업로드'),
  ('calendar',  '캘린더'),
  ('todo',      '할 일'),
  ('notes',     '노트'),
  ('search',    '검색 (장기 로드맵)'),
  ('community', '커뮤니티 (장기 로드맵)'),
  ('chat',      '채팅 (장기 로드맵)')
on conflict (key) do nothing;
