"use client";

import { useTransition } from "react";
import { format } from "date-fns";
import { XCircle } from "lucide-react";
import { toast } from "sonner";
import { cancelMaintenanceScheduleAction } from "@/features/admin/actions/broadcasts.actions";
import { AdminBadge } from "@/features/admin/components/ui";
import type { Tables, MaintenanceScheduleStatus } from "@/types/database.types";

const STATUS_BADGE: Record<MaintenanceScheduleStatus, { label: string; variant: "default" | "warning" | "success" | "danger" }> = {
  pending:   { label: "예약됨",   variant: "warning" },
  active:    { label: "진행 중",  variant: "danger" },
  completed: { label: "완료",     variant: "success" },
  cancelled: { label: "취소됨",   variant: "default" },
};

interface ScheduleListProps {
  schedules: Tables<"maintenance_schedules">[];
}

export function ScheduleList({ schedules }: ScheduleListProps) {
  const [isPending, startTransition] = useTransition();

  const handleCancel = (id: string) => {
    startTransition(async () => {
      try {
        await cancelMaintenanceScheduleAction(id);
        toast.success("예약을 취소했습니다.");
      } catch {
        toast.error("취소에 실패했습니다.");
      }
    });
  };

  if (schedules.length === 0) {
    return (
      <div className="admin-glass flex items-center justify-center py-10">
        <p className="text-sm admin-text-muted">등록된 예약 점검이 없습니다.</p>
      </div>
    );
  }

  return (
    <ul className="flex flex-col gap-3">
      {schedules.map((s) => {
        const badge = STATUS_BADGE[s.status];
        const canCancel = s.status === "pending" || s.status === "active";

        return (
          <li key={s.id} className="admin-glass flex items-start gap-4 p-4">
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-medium">{s.title}</p>
                <AdminBadge variant={badge.variant}>{badge.label}</AdminBadge>
              </div>
              <p className="mt-1 text-xs admin-text-muted">{s.message}</p>
              <div className="mt-2 text-xs admin-text-muted">
                {format(new Date(s.start_at), "yy/MM/dd HH:mm")}
                {" → "}
                {format(new Date(s.end_at), "yy/MM/dd HH:mm")}
                {s.announce_at && (
                  <span className="ml-2">공지: {format(new Date(s.announce_at), "yy/MM/dd HH:mm")}부터</span>
                )}
              </div>
            </div>
            {canCancel && (
              <button
                onClick={() => handleCancel(s.id)}
                disabled={isPending}
                aria-label="예약 취소"
                className="shrink-0 rounded-lg p-1.5 hover:bg-white/5 disabled:opacity-40"
              >
                <XCircle className="h-4 w-4 admin-text-muted" />
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}
