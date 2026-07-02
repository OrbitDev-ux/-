import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { ROUTES } from "@/constants/routes";

/**
 * 이메일 인증 링크(매직 링크/이메일 확인) 클릭 시 도달하는 콜백.
 * code를 세션으로 교환한 뒤 대시보드로 보냅니다.
 */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");

  if (code) {
    const supabase = await createClient();
    await supabase.auth.exchangeCodeForSession(code);
  }

  return NextResponse.redirect(`${origin}${ROUTES.dashboard}`);
}
