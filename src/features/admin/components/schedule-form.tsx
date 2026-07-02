"use client";

import { useActionState, useEffect, useRef } from "react";
import { CalendarClock } from "lucide-react";
import {
  createMaintenanceScheduleAction,
  type BroadcastActionState,
} from "@/features/admin/actions/broadcasts.actions";
import {
  AdminSection, AdminInput, AdminTextarea, AdminButton,
} from "@/features/admin/components/ui";

const init: BroadcastActionState = {};

export function ScheduleForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, action, isPending] = useActionState(createMaintenanceScheduleAction, init);

  useEffect(() => {
    if (state.success) formRef.current?.reset();
  }, [state.success]);

  return (
    <form ref={formRef} action={action} className="flex flex-col gap-4">
      <AdminSection
        title="예약 점검 등록"
        description="지정한 시작 시각에 Maintenance Mode가 자동으로 활성화되고, 종료 시각에 해제됩니다."
      >
        <AdminInput
          label="점검 제목"
          name="title"
          placeholder="예: 데이터베이스 업그레이드"
          required
          maxLength={100}
          error={state.fieldErrors?.title?.[0]}
        />

        <AdminTextarea
          label="사용자에게 보여줄 메시지"
          name="message"
          placeholder="예: 서버 업그레이드를 위해 잠시 점검을 진행합니다."
          required
          maxLength={1000}
          rows={3}
          error={state.fieldErrors?.message?.[0]}
        />

        <div className="grid grid-cols-2 gap-3">
          <AdminInput
            label="점검 시작 시각"
            name="startAt"
            type="datetime-local"
            required
            error={state.fieldErrors?.startAt?.[0]}
          />
          <AdminInput
            label="점검 종료 시각"
            name="endAt"
            type="datetime-local"
            required
            error={state.fieldErrors?.endAt?.[0]}
          />
        </div>

        <AdminInput
          label="사전 공지 시작 (선택 — 이 시각부터 예정된 점검 배너 표시)"
          name="announceAt"
          type="datetime-local"
        />

        {state.error && <p className="text-xs admin-danger">{state.error}</p>}
        {state.success && <p className="text-xs admin-success">예약이 등록되었습니다.</p>}

        <AdminButton type="submit" disabled={isPending}>
          <CalendarClock className="h-3.5 w-3.5" />
          {isPending ? "등록 중..." : "예약 등록"}
        </AdminButton>
      </AdminSection>
    </form>
  );
}
