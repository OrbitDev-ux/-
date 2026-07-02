"use server";

import { requireAdmin } from "@/lib/auth/require-admin";

export interface ServiceStatus {
  name: string;
  status: "operational" | "degraded" | "down";
  latencyMs: number | null;
}

export interface StatusDashboardData {
  services: ServiceStatus[];
  userStats: {
    totalUsers: number;
    newUsersToday: number;
    loginFailuresToday: number;
  };
  dataStats: {
    totalNotes: number;
    totalTodos: number;
    totalFiles: number;
    totalStorageBytes: number;
  };
  checkedAt: string;
}

/**
 * 실제로 측정 가능한 지표만 수집합니다.
 *
 * ⚠ CPU / Memory / 실시간 온라인 사용자: Vercel 서버리스 환경에서는
 *   인스턴스가 요청마다 분리되어 있어 측정이 불가능합니다.
 *   필요하다면 Vercel Analytics API / Sentry / Datadog 같은 APM을 연동하세요.
 *   여기서는 "연동 필요" 상태로 명시적으로 표기합니다.
 */
export async function getStatusDashboardAction(): Promise<StatusDashboardData> {
  const { adminClient } = await requireAdmin();

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayIso = todayStart.toISOString();

  // 각 서비스 상태를 ping 방식으로 측정
  const [dbResult, authResult, storageResult] = await Promise.allSettled([
    measureLatency(() =>
      adminClient.from("profiles").select("id", { count: "exact", head: true }).limit(1),
    ),
    measureLatency(() => adminClient.auth.admin.listUsers({ page: 1, perPage: 1 })),
    measureLatency(() => adminClient.storage.listBuckets()),
  ]);

  const services: ServiceStatus[] = [
    resolveStatus("Database", dbResult),
    resolveStatus("Authentication", authResult),
    resolveStatus("Storage", storageResult),
  ];

  // 사용자 통계 (parallel)
  const [usersRes, newUsersRes, loginFailRes, notesRes, todosRes, filesRes] =
    await Promise.all([
      adminClient.from("profiles").select("id", { count: "exact", head: true }),
      adminClient
        .from("profiles")
        .select("id", { count: "exact", head: true })
        .gte("created_at", todayIso),
      adminClient
        .from("login_attempts")
        .select("id", { count: "exact", head: true })
        .eq("succeeded", false)
        .gte("created_at", todayIso),
      adminClient.from("notes").select("id", { count: "exact", head: true }),
      adminClient.from("todos").select("id", { count: "exact", head: true }),
      adminClient.from("files").select("size_bytes"),
    ]);

  const totalStorageBytes = (filesRes.data ?? []).reduce((s, f) => s + f.size_bytes, 0);

  return {
    services,
    userStats: {
      totalUsers: usersRes.count ?? 0,
      newUsersToday: newUsersRes.count ?? 0,
      loginFailuresToday: loginFailRes.count ?? 0,
    },
    dataStats: {
      totalNotes: notesRes.count ?? 0,
      totalTodos: todosRes.count ?? 0,
      totalFiles: filesRes.data?.length ?? 0,
      totalStorageBytes,
    },
    checkedAt: new Date().toISOString(),
  };
}

async function measureLatency(fn: () => Promise<unknown>): Promise<number> {
  const start = Date.now();
  await fn();
  return Date.now() - start;
}

function resolveStatus(
  name: string,
  result: PromiseSettledResult<number>,
): ServiceStatus {
  if (result.status === "rejected") {
    return { name, status: "down", latencyMs: null };
  }
  const ms = result.value;
  return {
    name,
    status: ms < 500 ? "operational" : ms < 2000 ? "degraded" : "down",
    latencyMs: ms,
  };
}
