"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { toggleKillSwitchAction } from "@/features/admin/actions/system.actions";
import { AdminSection, AdminBadge } from "@/features/admin/components/ui";
import { cn } from "@/lib/utils";
import type { Tables } from "@/types/database.types";

interface KillSwitchesPanelProps {
  switches: Tables<"kill_switches">[];
}

export function KillSwitchesPanel({ switches }: KillSwitchesPanelProps) {
  const [isPending, startTransition] = useTransition();

  const handleToggle = (key: string, currentKilled: boolean) => {
    startTransition(async () => {
      const result = await toggleKillSwitchAction(key, !currentKilled);
      if (result.error) {
        toast.error(result.error);
      } else {
        const action = !currentKilled ? "차단됨" : "복구됨";
        toast.success(`${key} ${action}`);
      }
    });
  };

  const killedCount = switches.filter((s) => s.killed).length;

  return (
    <AdminSection
      title="Kill Switches"
      description="장애 발생 시 특정 기능을 즉시 차단합니다. killed = ON이면 해당 기능이 차단됩니다."
      badge={
        killedCount > 0 ? (
          <AdminBadge variant="danger">{killedCount}개 차단 중</AdminBadge>
        ) : (
          <AdminBadge variant="success">모두 정상</AdminBadge>
        )
      }
    >
      <ul className="flex flex-col divide-y admin-border">
        {switches.map((sw) => (
          <li
            key={sw.key}
            className={cn(
              "flex items-center justify-between py-3 px-2 rounded-lg transition-colors",
              sw.killed && "bg-red-950/20",
            )}
          >
            <div className="min-w-0">
              <p className={cn("text-sm font-medium", sw.killed && "admin-danger")}>
                {sw.label}
              </p>
              <p className="mt-0.5 text-xs admin-text-muted">{sw.key}</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={sw.killed}
              disabled={isPending}
              onClick={() => handleToggle(sw.key, sw.killed)}
              className={cn(
                "relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus:outline-none disabled:opacity-40",
                sw.killed ? "bg-red-500" : "bg-zinc-700",
              )}
            >
              <span
                className={cn(
                  "pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-lg transition-transform",
                  sw.killed ? "translate-x-4" : "translate-x-0",
                )}
              />
            </button>
          </li>
        ))}
        {switches.length === 0 && (
          <li className="py-6 text-center text-sm admin-text-muted">등록된 Kill Switch가 없습니다.</li>
        )}
      </ul>
    </AdminSection>
  );
}
