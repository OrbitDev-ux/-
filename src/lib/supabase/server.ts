import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "@/types/database.types";

/**
 * Server Component / Server Action / Route Handler에서 사용하는 Supabase 클라이언트.
 * Next.js 15에서 cookies()가 비동기이므로 이 함수도 async로 유지합니다.
 *
 * 주의: Server Component 안에서 set()을 호출하면 에러가 나는데, 이는 middleware가
 * 세션을 갱신하기 때문에 무해합니다 (Supabase 공식 가이드 패턴).
 */
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Server Component에서 호출된 경우 무시 (middleware가 갱신을 담당)
          }
        },
      },
    },
  );
}
