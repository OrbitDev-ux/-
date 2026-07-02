# StudyHub

학생을 위한 올인원 학습 플랫폼 + Production-Ready Admin System.  
Next.js 15 (App Router) · React 19 · TypeScript Strict · Supabase · Vercel

---

## 빠른 시작

### 1. Supabase 프로젝트 생성

[supabase.com](https://supabase.com)에서 새 프로젝트를 만든 뒤,  
**SQL Editor**에서 아래 파일을 **순서대로** 붙여 넣고 실행합니다.

```
supabase/migrations/0001_schema.sql   ← 전체 스키마 (테이블·함수·트리거·시드)
supabase/migrations/0002_rls.sql      ← RLS 정책 전체
supabase/migrations/0003_storage.sql  ← Storage 버킷 + 정책
```

> 세 파일 모두 **Idempotent**합니다 — 여러 번 실행해도 오류 없이 안전합니다.

### 2. 환경 변수 설정

```bash
cp .env.example .env.local
```

`.env.local`에 아래 값을 채워 넣습니다:

| 변수 | 위치 | 설명 |
|------|------|------|
| `NEXT_PUBLIC_SUPABASE_URL` | Project Settings → API → Project URL | 공개 |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Project Settings → API → anon public | 공개 |
| `SUPABASE_SERVICE_ROLE_KEY` | Project Settings → API → service_role | **절대 공개 금지** |

### 3. 설치 및 실행

```bash
npm install
npm run dev        # http://localhost:3000
npm run typecheck  # TypeScript 오류 검사
npm run build      # 프로덕션 빌드 검증
```

---

## 관리자 계정 만들기

1. `/signup`에서 일반 계정을 만듭니다.
2. Supabase Dashboard → **Authentication → Users**에서 해당 계정의 UUID를 복사합니다.
3. SQL Editor에서 실행합니다:
   ```sql
   insert into public.admin_users (user_id)
   values ('여기에-UUID-붙여넣기');
   ```
4. `/admin/login`에서 같은 이메일/비밀번호로 로그인합니다.

> `supabase/seed.sql`에 상세 안내가 있습니다.

---

## Admin System 기능 (v1)

| 경로 | 기능 |
|------|------|
| `/admin` | Status Dashboard (서비스 상태·통계·시스템 모드 현황) |
| `/admin/system/maintenance` | Maintenance Mode (점검 제목·메시지·예상 완료·CTA 버튼) |
| `/admin/system/emergency` | Emergency Shutdown (즉시 전체 차단·2단계 확인) |
| `/admin/system/whitelist` | Whitelist Mode (베타 계정 추가·삭제·검색) |
| `/admin/system/region` | Region Access (국가 허용/차단 목록, IP 기반) |
| `/admin/system/feature-flags` | Feature Flags (기능 ON/OFF, 코드 배포 불필요) |
| `/admin/system/kill-switches` | Kill Switches (장애 긴급 차단) |
| `/admin/system/broadcasts` | Broadcasts (배너·팝업 공지, 시간 범위·우선순위·색상) |
| `/admin/system/schedule` | Scheduled Maintenance (점검 자동 예약) |
| `/admin/security` | Audit Log (모든 관리자 작업 기록, 검색·페이지네이션) |

---

## 보안 설계 요약

- **RLS 전면 적용**: 모든 사용자 데이터 테이블은 `owner_id = auth.uid()` 기반 정책.
- **관리자 테이블 격리**: `admin_users`, `whitelist_entries`, `admin_audit_logs`, `login_attempts`는 RLS 정책 없음 → service role(서버 전용)만 접근 가능. `server-only`로 클라이언트 번들 유입 차단.
- **로그인 무차별 대입 방어**: 10분 내 5회 실패 시 차단. DB 기반으로 서버리스 다중 인스턴스에서 일관 동작.
- **미들웨어 체크 순서**: Emergency → Maintenance → 인증 → Whitelist → Region (가장 치명적인 것부터).
- **감사 로그**: 모든 관리자 작업이 `admin_audit_logs`에 IP·UA·이전값·변경값 포함 기록.
- **보안 HTTP 헤더**: CSP·X-Frame-Options·HSTS·Permissions-Policy 전역 적용.
- **파일 업로드**: MIME 화이트리스트·25MB 제한·서버 경로 재생성·Private 버킷·5분 만료 서명 URL.
- **Emergency Shutdown**: 2단계 확인 → 모든 접근 즉시 차단, `/emergency` 페이지만 노출.

---

## 폴더 구조 (Feature 기반)

```
src/
├── app/                     # 라우팅만 (얇게)
│   ├── (auth)/              # 로그인·회원가입
│   ├── (dashboard)/         # 학생용 — 인증 가드 적용
│   ├── admin/               # 관리자 패널 — 별도 관리자 인증 가드
│   │   └── system/          # System Module 서브 라우트
│   ├── maintenance/         # 점검 안내 페이지
│   ├── emergency/           # 긴급 차단 페이지
│   └── blocked/             # Whitelist·Region 차단 페이지
├── features/                # 도메인 로직 (actions·components·hooks)
│   ├── admin/
│   ├── auth/
│   ├── calendar/
│   ├── dashboard/
│   ├── exams/
│   ├── files/
│   ├── notes/
│   ├── profile/
│   ├── subjects/
│   └── todos/
├── components/              # ui/ (shadcn 원본) + shared/ (공용)
├── lib/                     # supabase 클라이언트, validations, utils
├── hooks/                   # useDebounceCallback 등 전역 훅
├── providers/               # ThemeProvider
├── constants/               # ROUTES, NAV_ITEMS, PRIORITY_LABEL 등
└── types/                   # database.types.ts
```

---

## 장기 로드맵

그룹 스터디·커뮤니티·실시간 채팅·PWA·AI 요약은 Feature Flags로 자리를 잡아두었습니다.  
`owner_id` 소유 모델 위에 `study_groups` / `group_members` 테이블을 추가하는 방식으로 확장 가능합니다.
