"use client";

import { useActionState, useEffect, useRef } from "react";
import { format } from "date-fns";
import { Megaphone } from "lucide-react";
import {
  createBroadcastAction,
  type BroadcastActionState,
} from "@/features/admin/actions/broadcasts.actions";
import {
  AdminSection, AdminInput, AdminTextarea, AdminSelect, AdminButton,
} from "@/features/admin/components/ui";

const init: BroadcastActionState = {};

const COLOR_OPTIONS = [
  { value: "blue",  label: "🔵 Blue (정보)" },
  { value: "green", label: "🟢 Green (성공/긍정)" },
  { value: "amber", label: "🟡 Amber (주의)" },
  { value: "red",   label: "🔴 Red (경고/중요)" },
  { value: "gray",  label: "⚫ Gray (일반)" },
];

const TYPE_OPTIONS = [
  { value: "banner", label: "배너 (상단 고정 띠)" },
  { value: "popup",  label: "팝업 (모달)" },
];

function nowLocal() {
  return format(new Date(), "yyyy-MM-dd'T'HH:mm");
}

export function BroadcastForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, action, isPending] = useActionState(createBroadcastAction, init);

  useEffect(() => {
    if (state.success) formRef.current?.reset();
  }, [state.success]);

  return (
    <form ref={formRef} action={action} className="flex flex-col gap-4">
      <AdminSection title="새 공지 작성">
        <div className="grid grid-cols-2 gap-3">
          <AdminSelect
            label="표시 방식"
            name="displayType"
            defaultValue="banner"
            options={TYPE_OPTIONS}
          />
          <AdminSelect
            label="색상"
            name="color"
            defaultValue="blue"
            options={COLOR_OPTIONS}
          />
        </div>

        <AdminInput
          label="제목 (최대 100자)"
          name="title"
          placeholder="공지 제목을 입력하세요"
          required
          maxLength={100}
          error={state.fieldErrors?.title?.[0]}
        />

        <AdminTextarea
          label="내용 (최대 2000자)"
          name="content"
          placeholder="공지 내용을 입력하세요"
          required
          maxLength={2000}
          rows={4}
          error={state.fieldErrors?.content?.[0]}
        />

        <div className="grid grid-cols-2 gap-3">
          <AdminInput
            label="게시 시작"
            name="startAt"
            type="datetime-local"
            defaultValue={nowLocal()}
            required
            error={state.fieldErrors?.startAt?.[0]}
          />
          <AdminInput
            label="게시 종료 (비워두면 무기한)"
            name="endAt"
            type="datetime-local"
          />
        </div>

        <AdminInput
          label="우선순위 (숫자 클수록 먼저 표시)"
          name="priority"
          type="number"
          defaultValue="0"
          min={0}
          max={100}
        />

        <div className="flex gap-4">
          <label className="flex cursor-pointer items-center gap-2 text-xs">
            <input type="checkbox" name="isPinned" className="h-3.5 w-3.5 accent-[hsl(var(--admin-accent))]" />
            <span className="admin-text-muted">상단 고정</span>
          </label>
          <label className="flex cursor-pointer items-center gap-2 text-xs">
            <input type="checkbox" name="dismissible" defaultChecked className="h-3.5 w-3.5 accent-[hsl(var(--admin-accent))]" />
            <span className="admin-text-muted">닫기 버튼 허용</span>
          </label>
        </div>

        {state.error && <p className="text-xs admin-danger">{state.error}</p>}
        {state.success && <p className="text-xs admin-success">공지가 게시되었습니다.</p>}

        <AdminButton type="submit" disabled={isPending}>
          <Megaphone className="h-3.5 w-3.5" />
          {isPending ? "게시 중..." : "공지 게시"}
        </AdminButton>
      </AdminSection>
    </form>
  );
}
