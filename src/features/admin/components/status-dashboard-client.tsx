"use client";

import { useState, useTransition } from "react";
import { RefreshCw } from "lucide-react";
import { getStatusDashboardAction, type StatusDashboardData } from "@/features/admin/actions/status.actions";
import { AdminStatCard } from "@/features/admin/components/admin-stat-card";
import { AdminButton, StatusDot, AdminBadge } from "@/features/admin/components/ui";
import { formatFileSize } from "@/lib/format";
import { Users, FileText, CheckSquare, HardDrive } from "lucide-react";

interface StatusDashboardClientProps {
  initial: StatusDashboardData;
}

const STATUS_LABEL = {
  operational: "정상",
  degraded: "불안정",
  down: "장애",
} as const;

const STATUS_BADGE_VARIANT: Record<string, "success" | "warning" | "danger"> = {
  operational: "success",
  degraded: "warning",
  down: "danger",
};

export function StatusDashboardClient({ initial }: StatusDashboardClientProps) {
  const [data, setData] = useState(initial);
  const [isPending, startTransition] = useTransition();

  const refresh = () => {
    startTransition(async () => {
      const next = await getStatusDashboardAction();
      setData(next);
    });
  };

  return (
    <div className="flex flex-col gap-5">
      {/* 상단 — 마지막 체크 시각 + 새로고침 */}
      <div className="flex items-center justify-between">
        <p className="text-xs admin-text-muted">
          마지막 체크: {new Date(data.checkedAt).toLocaleString("ko-KR")}
        </p>
        <AdminButton size="sm" variant="ghost" onClick={refresh} disabled={isPending}>
          <RefreshCw className={`h-3.5 w-3.5 ${isPending ? "animate-spin" : ""}`} />
          {isPending ? "측정 중..." : "새로고침"}
        </AdminButton>
      </div>

      {/* 서비스 상태 카드 */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {data.services.map((svc) => (
          <div key={svc.name} className="admin-glass flex items-center justify-between p-4">
            <div>
              <p className="text-xs admin-text-muted">{svc.name}</p>
              <p className="mt-1 text-sm font-medium">{STATUS_LABEL[svc.status]}</p>
              {svc.latencyMs !== null && (
                <p className="mt-0.5 text-xs admin-text-muted">{svc.latencyMs}ms</p>
              )}
            </div>
            <div className="flex items-center gap-2">
              <StatusDot status={svc.status} />
              <AdminBadge variant={STATUS_BADGE_VARIANT[svc.status]}>
                {STATUS_LABEL[svc.status]}
              </AdminBadge>
            </div>
          </div>
        ))}
      </div>

      {/* APM 안내 (측정 불가 지표) */}
      <div className="admin-glass p-4">
        <p className="text-xs admin-text-muted">
          ℹ CPU · Memory · 실시간 동시접속자는 Vercel 서버리스 환경에서 인스턴스 단위 측정이 불가합니다.
          정밀 APM이 필요하다면{" "}
          <a href="https://vercel.com/docs/observability" target="_blank" rel="noopener noreferrer" className="admin-accent underline">
            Vercel Analytics
          </a>
          {" "}또는 Sentry / Datadog을 연동하세요.
        </p>
      </div>

      {/* 데이터 통계 */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <AdminStatCard icon={Users}       label="총 사용자"  value={data.userStats.totalUsers}       hint={`오늘 +${data.userStats.newUsersToday}`} />
        <AdminStatCard icon={CheckSquare} label="로그인 실패 (오늘)" value={data.userStats.loginFailuresToday} />
        <AdminStatCard icon={FileText}    label="총 노트"    value={data.dataStats.totalNotes} />
        <AdminStatCard icon={HardDrive}   label="저장 용량"  value={formatFileSize(data.dataStats.totalStorageBytes)} />
      </div>
    </div>
  );
}
