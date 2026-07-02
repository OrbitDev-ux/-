import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "@/types/database.types";

/**
 * 브라우저(Client Component)에서 사용하는 Supabase 클라이언트.
 * 매 렌더마다 새 인스턴스를 만들지 않도록 호출하는 쪽에서 useMemo로 감싸 사용합니다.
 */
export function createClient() {
  return createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}
