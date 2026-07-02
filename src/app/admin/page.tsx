import type { Metadata } from "next";
import { Users, BookOpen, CheckSquare, FileText, HardDrive, AlertTriangle, ShieldCheck } from "lucide-react";
import { getAdminStats } from "@/features/admin/actions/admin.actions";
import { createClient } from "@/lib/supabase/server";
import { AdminStatCard } from "@/features/admin/components/admin-stat-card";
import { StatusOverviewPanel } from "@/features/admin/components/status-overview-panel";
import { formatFileSize } from "@/lib/format";

export const metadata: Metadata = { title: "Status Dashboard" };

export default async function AdminOverviewPage() {
  const [stats, supabase] = await Promise.all([getAdminStats(), createClient()]);

  const { data: settings } = await supabase
    .from("system_settings")
    .select("maintenance_enabled, emergency_shutdown_enabled, whitelist_enabled, region_access_mode")
    .eq("id", true)
    .maybeSingle();

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-xl font-semibold">Status Dashboard</h1>
        <p className="mt-1 text-xs admin-text-muted">
          서비스 전체 현황을 한눈에 확인하세요.
        </p>
      </div>

      {/* 시스템 경고 배너 */}
      {settings?.emergency_shutdown_enabled && (
        <div className="flex items-center gap-2 rounded-xl border border-red-800/40 bg-red-950/20 px-4 py-3">
          <AlertTriangle className="h-4 w-4 text-red-400" />
          <span className="text-sm text-red-300 font-medium">Emergency Shutdown 활성화 중</span>
        </div>
      )}
      {settings?.maintenance_enabled && (
        <div className="flex items-center gap-2 rounded-xl border border-amber-800/40 bg-amber-950/20 px-4 py-3">
          <ShieldCheck className="h-4 w-4 text-amber-400" />
          <span className="text-sm text-amber-300 font-medium">Maintenance Mode 활성화 중</span>
        </div>
      )}

      {/* 통계 카드 */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <AdminStatCard icon={Users}       label="총 사용자"  value={stats.userCount} hint={`오늘 +${stats.newUsersToday}`} />
        <AdminStatCard icon={BookOpen}    label="등록 과목"  value={stats.subjectCount} />
        <AdminStatCard icon={CheckSquare} label="할 일"      value={stats.todoCount} />
        <AdminStatCard icon={FileText}    label="노트"       value={stats.noteCount} />
        <AdminStatCard icon={HardDrive}   label="저장 용량"  value={formatFileSize(stats.totalStorageBytes)} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_360px]">
        <div className="admin-glass p-5">
          <h2 className="mb-4 text-sm font-medium">최근 로그인 시도</h2>
          {stats.recentLogins.length === 0 ? (
            <p className="text-sm admin-text-muted">기록이 없습니다.</p>
          ) : (
            <ul className="flex flex-col divide-y admin-border">
              {stats.recentLogins.map((log, i) => (
                <li key={i} className="flex items-center justify-between py-2.5 text-sm">
                  <span className="admin-text-muted truncate">{log.identifier}</span>
                  <span className={log.succeeded ? "admin-success" : "admin-danger text-xs"}>
                    {log.succeeded ? "성공" : "실패"}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <StatusOverviewPanel
          maintenanceOn={settings?.maintenance_enabled ?? false}
          emergencyOn={settings?.emergency_shutdown_enabled ?? false}
          whitelistOn={settings?.whitelist_enabled ?? false}
          regionMode={settings?.region_access_mode ?? "disabled"}
        />
      </div>
    </div>
  );
}
