"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin, logAdminAction } from "@/lib/auth/require-admin";
import { ROUTES } from "@/constants/routes";

export interface AdminActionState {
  error?: string;
  fieldErrors?: Record<string, string[]>;
  success?: boolean;
}

// ─────────────────────────────────────────────────────────────────────────────
// 통계 (Status Dashboard용)
// ─────────────────────────────────────────────────────────────────────────────
export async function getAdminStats() {
  const { adminClient } = await requireAdmin();

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayIso = todayStart.toISOString();

  const [users, newUsers, subjects, todos, notes, files, loginFails, recentLogins] =
    await Promise.all([
      adminClient.from("profiles").select("id", { count: "exact", head: true }),
      adminClient
        .from("profiles")
        .select("id", { count: "exact", head: true })
        .gte("created_at", todayIso),
      adminClient.from("subjects").select("id", { count: "exact", head: true }),
      adminClient.from("todos").select("id", { count: "exact", head: true }),
      adminClient.from("notes").select("id", { count: "exact", head: true }),
      adminClient.from("files").select("size_bytes"),
      adminClient
        .from("login_attempts")
        .select("id", { count: "exact", head: true })
        .eq("succeeded", false)
        .gte("created_at", todayIso),
      adminClient
        .from("login_attempts")
        .select("identifier, succeeded, created_at")
        .order("created_at", { ascending: false })
        .limit(20),
    ]);

  const totalStorageBytes = (files.data ?? []).reduce((sum, f) => sum + f.size_bytes, 0);

  return {
    userCount: users.count ?? 0,
    newUsersToday: newUsers.count ?? 0,
    subjectCount: subjects.count ?? 0,
    todoCount: todos.count ?? 0,
    noteCount: notes.count ?? 0,
    totalStorageBytes,
    loginFailuresToday: loginFails.count ?? 0,
    recentLogins: recentLogins.data ?? [],
  };
}

export async function getAuditLogs() {
  const { adminClient } = await requireAdmin();
  const { data } = await adminClient
    .from("admin_audit_logs")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(50);
  return data ?? [];
}

// ─────────────────────────────────────────────────────────────────────────────
// 관리자 계정 관리
// ─────────────────────────────────────────────────────────────────────────────
export async function grantAdminAction(userId: string): Promise<AdminActionState> {
  let auth;
  try { auth = await requireAdmin(); } catch { return { error: "관리자 권한이 없습니다." }; }
  const { user, adminClient } = auth;

  const { error } = await adminClient
    .from("admin_users")
    .insert({ user_id: userId });

  if (error) {
    if (error.code === "23505") return { error: "이미 관리자 계정입니다." };
    return { error: "관리자 권한 부여에 실패했습니다." };
  }

  await logAdminAction(adminClient, user.id, {
    action: "admin.grant",
    target: userId,
    newValue: { user_id: userId },
  });

  revalidatePath(ROUTES.admin.root);
  return { success: true };
}

export async function revokeAdminAction(userId: string): Promise<AdminActionState> {
  const { user, adminClient } = await requireAdmin();

  // 자기 자신의 권한은 제거할 수 없습니다.
  if (userId === user.id) {
    return { error: "자신의 관리자 권한은 제거할 수 없습니다." };
  }

  await adminClient.from("admin_users").delete().eq("user_id", userId);

  await logAdminAction(adminClient, user.id, {
    action: "admin.revoke",
    target: userId,
    previousValue: { user_id: userId },
  });

  revalidatePath(ROUTES.admin.root);
  return { success: true };
}
