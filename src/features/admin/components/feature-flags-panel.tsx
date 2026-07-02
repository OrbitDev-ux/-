"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { toggleFeatureFlagAction } from "@/features/admin/actions/system.actions";
import { AdminSection, AdminToggle, AdminBadge } from "@/features/admin/components/ui";
import type { Tables } from "@/types/database.types";

interface FeatureFlagsPanelProps {
  flags: Tables<"feature_flags">[];
}

export function FeatureFlagsPanel({ flags }: FeatureFlagsPanelProps) {
  const [isPending, startTransition] = useTransition();

  const handleToggle = (key: string, currentEnabled: boolean) => {
    startTransition(async () => {
      const result = await toggleFeatureFlagAction(key, !currentEnabled);
      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success(`${key} ${!currentEnabled ? "활성화" : "비활성화"}됨`);
      }
    });
  };

  return (
    <AdminSection
      title="Feature Flags"
      description="코드 배포 없이 기능을 즉시 켜고 끌 수 있습니다."
      badge={
        <AdminBadge variant="default">
          {flags.filter((f) => f.enabled).length}/{flags.length} 활성
        </AdminBadge>
      }
    >
      <ul className="flex flex-col divide-y admin-border">
        {flags.map((flag) => (
          <li key={flag.key} className="flex items-center justify-between py-3">
            <div className="min-w-0">
              <p className="text-sm font-medium">{flag.label}</p>
              <p className="mt-0.5 text-xs admin-text-muted truncate">{flag.key}</p>
              {flag.description && (
                <p className="mt-0.5 text-xs admin-text-muted">{flag.description}</p>
              )}
            </div>
            <AdminToggle
              checked={flag.enabled}
              onChange={() => handleToggle(flag.key, flag.enabled)}
              disabled={isPending}
            />
          </li>
        ))}
        {flags.length === 0 && (
          <li className="py-6 text-center text-sm admin-text-muted">등록된 Feature Flag가 없습니다.</li>
        )}
      </ul>
    </AdminSection>
  );
}
