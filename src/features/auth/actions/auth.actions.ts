"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { loginSchema, signupSchema } from "@/lib/validations/auth";
import { ROUTES } from "@/constants/routes";

export interface AuthActionState {
  error?: string;
  fieldErrors?: Record<string, string[]>;
}

const MAX_LOGIN_ATTEMPTS = 5;
const LOGIN_WINDOW_MINUTES = 10;

/**
 * 동일 이메일에 대해 최근 LOGIN_WINDOW_MINUTES분 내 실패가 MAX_LOGIN_ATTEMPTS회 이상이면 차단합니다.
 * DB 테이블 기반으로 구현해 서버리스 다중 인스턴스 환경에서도 일관되게 동작합니다
 * (인메모리 Map은 인스턴스마다 따로 카운트되어 무력화될 수 있음).
 */
async function isLoginRateLimited(email: string): Promise<boolean> {
  const adminClient = createAdminClient();
  const since = new Date(Date.now() - LOGIN_WINDOW_MINUTES * 60_000).toISOString();

  const { count } = await adminClient
    .from("login_attempts")
    .select("id", { count: "exact", head: true })
    .eq("identifier", email)
    .eq("succeeded", false)
    .gte("created_at", since);

  return (count ?? 0) >= MAX_LOGIN_ATTEMPTS;
}

async function recordLoginAttempt(email: string, succeeded: boolean) {
  const adminClient = createAdminClient();
  await adminClient.from("login_attempts").insert({ identifier: email, succeeded });
}

export async function signUpAction(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = signupSchema.safeParse({
    displayName: formData.get("displayName"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { display_name: parsed.data.displayName },
    },
  });

  if (error) {
    // Supabase 원문 에러를 그대로 노출하지 않고 사용자 친화적 메시지로 변환합니다.
    if (error.message.includes("already registered")) {
      return { error: "이미 가입된 이메일입니다." };
    }
    return { error: "회원가입에 실패했습니다. 잠시 후 다시 시도해주세요." };
  }

  redirect(ROUTES.dashboard);
}

export async function signInAction(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }

  const supabase = await createClient();

  if (await isLoginRateLimited(parsed.data.email)) {
    return { error: `로그인 시도가 너무 많습니다. ${LOGIN_WINDOW_MINUTES}분 후 다시 시도해주세요.` };
  }

  const { error } = await supabase.auth.signInWithPassword(parsed.data);

  await recordLoginAttempt(parsed.data.email, !error);

  if (error) {
    return { error: "이메일 또는 비밀번호가 올바르지 않습니다." };
  }

  revalidatePath("/", "layout");
  redirect(ROUTES.dashboard);
}

export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect(ROUTES.login);
}
