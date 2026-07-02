"use client";

import { useState, useTransition } from "react";
import { AlertTriangle, Zap } from "lucide-react";
import { toast } from "sonner";
import { toggleEmergencyShutdownAction } from "@/features/admin/actions/system.actions";
import { AdminSection, AdminButton, AdminBadge } from "@/features/admin/components/ui";
import { cn } from "@/lib/utils";

export function EmergencyShutdownPanel({ enabled }: { enabled: boolean }) {
  const [active, setActive] = useState(enabled);
  const [isPending, startTransition] = useTransition();
  const [confirmStep, setConfirmStep] = useState(false);

  const handleToggle = () => {
    if (!active && !confirmStep) {
      setConfirmStep(true);
      return;
    }
    startTransition(async () => {
      const result = await toggleEmergencyShutdownAction(!active);
      if (result.error) {
        toast.error(result.error);
      } else {
        setActive((prev) => !prev);
        setConfirmStep(false);
        toast.success(active ? "긴급 셧다운 해제됨" : "긴급 셧다운 활성화됨");
      }
    });
  };

  return (
    <div className="flex flex-col gap-4">
      <AdminSection
        title="현재 상태"
        badge={
          <AdminBadge variant={active ? "danger" : "success"}>
            {active ? "SHUTDOWN ACTIVE" : "정상 운영"}
          </AdminBadge>
        }
      >
        <div className={cn(
          "rounded-xl border p-4 text-sm",
          active
            ? "border-red-800/40 bg-red-950/20 text-red-300"
            : "border-emerald-800/30 bg-emerald-950/10 text-emerald-400",
        )}>
          {active
            ? "서비스가 현재 완전 차단 상태입니다. 관리자 이외에는 접근이 불가능합니다."
            : "서비스가 정상 운영 중입니다."}
        </div>
      </AdminSection>

      {confirmStep && !active && (
        <AdminSection title="⚠ 긴급 셧다운 확인">
          <p className="text-sm text-amber-300">
            활성화하면 관리자를 제외한 <strong>모든 사용자의 접근이 즉시 차단</strong>됩니다.
            계속하시겠습니까?
          </p>
          <div className="flex gap-2">
            <AdminButton
              variant="danger"
              onClick={handleToggle}
              disabled={isPending}
            >
              <Zap className="h-3.5 w-3.5" />
              {isPending ? "처리 중..." : "확인 — 지금 차단하기"}
            </AdminButton>
            <AdminButton
              variant="ghost"
              onClick={() => setConfirmStep(false)}
              disabled={isPending}
            >
              취소
            </AdminButton>
          </div>
        </AdminSection>
      )}

      {(!confirmStep || active) && (
        <div className="flex gap-2">
          {active ? (
            <AdminButton
              variant="primary"
              onClick={handleToggle}
              disabled={isPending}
            >
              <AlertTriangle className="h-3.5 w-3.5" />
              {isPending ? "처리 중..." : "셧다운 해제하기"}
            </AdminButton>
          ) : (
            <AdminButton
              variant="danger"
              onClick={handleToggle}
              disabled={isPending}
            >
              <Zap className="h-3.5 w-3.5" />
              긴급 셧다운 시작
            </AdminButton>
          )}
        </div>
      )}
    </div>
  );
}
