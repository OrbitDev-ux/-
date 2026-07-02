"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { loginSchema } from "@/lib/validations/auth";
import { ROUTES } from "@/constants/routes";

export interface AdminAuthState {
  error?: string;
}

const MAX_ATTEMPTS = 5;
const WINDOW_MINUTES = 10;

export async function adminSignInAction(
  _prevState: AdminAuthState,
  formData: FormData,
): Promise<AdminAuthState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { error: "이메일과 비밀번호를 확인해주세요." };

  const adminClient = createAdminClient();
  const identifier = `admin:${parsed.data.email}`;
  const since = new Date(Date.now() - WINDOW_MINUTES * 60_000).toISOString();

  const { count } = await adminClient
    .from("login_attempts")
    .select("id", { count: "exact", head: true })
    .eq("identifier", identifier)
    .eq("succeeded", false)
    .gte("created_at", since);

  if ((count ?? 0) >= MAX_ATTEMPTS) {
    return { error: `로그인 시도가 너무 많습니다. ${WINDOW_MINUTES}분 후 다시 시도해주세요.` };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error || !data.user) {
    await adminClient.from("login_attempts").insert({ identifier, succeeded: false });
    return { error: "이메일 또는 비밀번호가 올바르지 않습니다." };
  }

  const { data: adminRow } = await adminClient
    .from("admin_users")
    .select("user_id")
    .eq("user_id", data.user.id)
    .maybeSingle();

  if (!adminRow) {
    await adminClient.from("login_attempts").insert({ identifier, succeeded: false });
    // 일반 계정으로는 로그인됐지만 관리자 권한이 없으므로 세션을 종료시켜 혼동을 막습니다.
    await supabase.auth.signOut();
    return { error: "관리자 계정이 아닙니다." };
  }

  await adminClient.from("login_attempts").insert({ identifier, succeeded: true });
  await adminClient.from("admin_audit_logs").insert({
    admin_id: data.user.id,
    action: "admin.login",
  });

  redirect(ROUTES.admin.root);
}
