-- ============================================================
-- 관리자 계정 부트스트랩
--
-- 1) 먼저 일반 회원가입(/signup)으로 관리자가 될 계정을 하나 만드세요.
-- 2) Supabase Dashboard > Authentication > Users 에서 방금 만든 계정의 UUID를 복사하세요.
-- 3) 아래 INSERT문의 'YOUR-USER-UUID-HERE' 부분을 교체한 뒤 Supabase SQL Editor에서 실행하세요.
--
-- 이렇게 SQL로만 관리자를 지정하는 이유: 회원가입 화면에서 누구나 관리자가 될 수 있는
-- 경로를 만들지 않기 위함입니다. 관리자 부여는 반드시 DB에 직접 접근 권한이 있는
-- 운영자만 수행할 수 있어야 합니다.
-- ============================================================

insert into public.admin_users (user_id)
values ('YOUR-USER-UUID-HERE');
