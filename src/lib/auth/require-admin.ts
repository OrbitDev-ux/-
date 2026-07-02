import "server-only";
import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export class UnauthorizedAdminError extends Error {
  constructor() {
    super("관리자 권한이 없습니다.");
    this.name = "UnauthorizedAdminError";
  }
}

export async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new UnauthorizedAdminError();

  const adminClient = createAdminClient();
  const { data: adminRow } = await adminClient
    .from("admin_users")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!adminRow) throw new UnauthorizedAdminError();

  return { user, adminClient };
}

export async function isCurrentUserAdmin(): Promise<boolean> {
  try {
    await requireAdmin();
    return true;
  } catch {
    return false;
  }
}

interface AuditPayload {
  action: string;
  target?: string;
  previousValue?: Record<string, unknown>;
  newValue?: Record<string, unknown>;
  success?: boolean;
  detail?: Record<string, unknown>;
}

/**
 * 관리자 작업을 감사 로그에 기록합니다.
 * IP 주소와 User-Agent는 request headers에서 자동으로 수집합니다.
 * 실패해도 throw하지 않아 본 작업 흐름을 막지 않습니다.
 */
export async function logAdminAction(
  adminClient: ReturnType<typeof createAdminClient>,
  adminId: string,
  payload: AuditPayload,
) {
  try {
    const headerStore = await headers();
    const ipAddress =
      headerStore.get("x-forwarded-for")?.split(",")[0]?.trim() ??
      headerStore.get("x-real-ip") ??
      null;
    const userAgent = headerStore.get("user-agent") ?? null;

    await adminClient.from("admin_audit_logs").insert({
      admin_id: adminId,
      action: payload.action,
      target: payload.target ?? null,
      detail: payload.detail ?? null,
      previous_value: payload.previousValue ?? null,
      new_value: payload.newValue ?? null,
      success: payload.success ?? true,
      ip_address: ipAddress,
      user_agent: userAgent,
    });
  } catch {
    // 감사 로그 실패는 무시 — 본 작업을 중단하면 안 됩니다
  }
}
