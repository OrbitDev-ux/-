import "server-only";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database.types";

/**
 * Service Role 클라이언트 — RLS를 완전히 우회합니다.
 *
 * 절대 규칙:
 *  - 이 파일은 "server-only"로 봉인되어 있어 실수로라도 클라이언트 번들에 포함되면 빌드가 실패합니다.
 *  - SUPABASE_SERVICE_ROLE_KEY는 NEXT_PUBLIC_ 접두사를 붙이지 않습니다 (브라우저 노출 절대 금지).
 *  - 이 클라이언트는 admin Server Action 내부에서, 그것도 isCurrentUserAdmin() 검증을 통과한
 *    이후에만 사용해야 합니다. 권한 검증 없이 이 클라이언트를 호출하는 코드는 보안 결함입니다.
 */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY가 설정되지 않았습니다. 관리자 기능을 사용하려면 .env에 추가하세요.",
    );
  }

  return createSupabaseClient<Database>(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
