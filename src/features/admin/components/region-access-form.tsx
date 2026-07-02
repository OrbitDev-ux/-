"use client";

import { useActionState } from "react";
import { Globe } from "lucide-react";
import { updateRegionAccessAction, type SystemActionState } from "@/features/admin/actions/system.actions";
import { AdminSection, AdminSelect, AdminTextarea, AdminButton, AdminBadge } from "@/features/admin/components/ui";
import type { RegionAccessMode } from "@/types/database.types";

const init: SystemActionState = {};

const MODE_OPTIONS = [
  { value: "disabled", label: "비활성화 (모든 국가 허용)" },
  { value: "allowlist", label: "허용 목록 — 등록 국가만 접근" },
  { value: "blocklist", label: "차단 목록 — 등록 국가 접근 차단" },
];

interface Props {
  mode: RegionAccessMode;
  regionList: string[];
}

export function RegionAccessForm({ mode, regionList }: Props) {
  const [state, action, isPending] = useActionState(updateRegionAccessAction, init);

  return (
    <form action={action} className="flex flex-col gap-4">
      <AdminSection
        title="접근 정책"
        badge={<AdminBadge variant={mode === "disabled" ? "default" : "warning"}>{mode.toUpperCase()}</AdminBadge>}
        description="⚠ VPN을 이용하면 우회 가능합니다. 보안의 보조 수단으로만 사용하세요."
      >
        <AdminSelect
          label="모드"
          name="mode"
          defaultValue={mode}
          options={MODE_OPTIONS}
        />

        <AdminTextarea
          label="국가 코드 목록 (ISO 3166-1 alpha-2, 쉼표나 줄바꿈으로 구분)"
          name="regionList"
          defaultValue={regionList.join(", ")}
          placeholder="KR, US, JP, DE"
          rows={4}
          error={state.fieldErrors?.regionList?.[0]}
        />
        <p className="text-xs admin-text-muted">
          예시: KR (대한민국), US (미국), JP (일본), CN (중국), RU (러시아)
        </p>
      </AdminSection>

      {state.error && <p className="text-xs admin-danger">{state.error}</p>}
      {state.success && <p className="text-xs admin-success">저장되었습니다.</p>}

      <AdminButton type="submit" disabled={isPending}>
        <Globe className="h-3.5 w-3.5" />
        {isPending ? "저장 중..." : "설정 저장"}
      </AdminButton>
    </form>
  );
}
