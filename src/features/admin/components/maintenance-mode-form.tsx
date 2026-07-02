"use client";

import { useActionState } from "react";
import { Wrench } from "lucide-react";
import { updateMaintenanceAction, type SystemActionState } from "@/features/admin/actions/system.actions";
import {
  AdminSection, AdminInput, AdminTextarea, AdminButton, AdminBadge,
} from "@/features/admin/components/ui";

const init: SystemActionState = {};

interface Props {
  enabled: boolean;
  title: string;
  message: string;
  estimatedFinish: string | null;
  buttonText: string | null;
  buttonUrl: string | null;
}

function toDatetimeLocal(iso: string | null) {
  if (!iso) return "";
  return iso.slice(0, 16); // "YYYY-MM-DDTHH:MM"
}

export function MaintenanceModeForm(props: Props) {
  const [state, action, isPending] = useActionState(updateMaintenanceAction, init);

  return (
    <form action={action} className="flex flex-col gap-4">
      <AdminSection
        title="상태"
        description="이 설정을 켜면 즉시 적용됩니다."
        badge={
          <AdminBadge variant={props.enabled ? "warning" : "default"}>
            {props.enabled ? "점검 중" : "정상 운영"}
          </AdminBadge>
        }
      >
        <label className="flex cursor-pointer items-center gap-3">
          <input type="hidden" name="enabled" value="" />
          <input
            type="checkbox"
            name="enabled"
            defaultChecked={props.enabled}
            className="h-4 w-4 accent-[hsl(var(--admin-accent))]"
          />
          <span className="text-sm">Maintenance Mode 활성화</span>
        </label>
      </AdminSection>

      <AdminSection title="점검 페이지 내용">
        <AdminInput
          label="제목"
          name="title"
          defaultValue={props.title}
          placeholder="서비스 점검 안내"
          required
          maxLength={100}
          error={state.fieldErrors?.title?.[0]}
        />
        <AdminTextarea
          label="메시지"
          name="message"
          defaultValue={props.message}
          placeholder="더 나은 서비스를 위해 점검을 진행하고 있습니다."
          rows={3}
          required
          maxLength={1000}
          error={state.fieldErrors?.message?.[0]}
        />
        <AdminInput
          label="예상 완료 시간 (선택)"
          name="estimatedFinish"
          type="datetime-local"
          defaultValue={toDatetimeLocal(props.estimatedFinish)}
        />
      </AdminSection>

      <AdminSection title="CTA 버튼 (선택)" description="점검 페이지에 표시할 버튼을 설정합니다.">
        <div className="grid grid-cols-2 gap-3">
          <AdminInput
            label="버튼 텍스트"
            name="buttonText"
            defaultValue={props.buttonText ?? ""}
            placeholder="상태 페이지 확인"
            maxLength={50}
          />
          <AdminInput
            label="버튼 링크"
            name="buttonUrl"
            defaultValue={props.buttonUrl ?? ""}
            placeholder="https://status.example.com"
            type="url"
            error={state.fieldErrors?.buttonUrl?.[0]}
          />
        </div>
      </AdminSection>

      {state.error && <p className="text-xs admin-danger">{state.error}</p>}
      {state.success && <p className="text-xs admin-success">저장되었습니다.</p>}

      <div className="flex items-center gap-3">
        <AdminButton type="submit" disabled={isPending}>
          <Wrench className="h-3.5 w-3.5" />
          {isPending ? "저장 중..." : "설정 저장"}
        </AdminButton>
      </div>
    </form>
  );
}
