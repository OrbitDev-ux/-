import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ROUTES } from "@/constants/routes";

/**
 * 루트 페이지는 별도 마케팅 랜딩 없이, 로그인 상태에 따라 즉시 분기합니다.
 * v1은 내부 학습 도구 성격이 강해 랜딩보다 빠른 진입(3초 룰)이 우선합니다.
 */
export default async function RootPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  redirect(user ? ROUTES.dashboard : ROUTES.login);
}
