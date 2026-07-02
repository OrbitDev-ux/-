"use client";

import { useActionState, useEffect, useRef } from "react";
import { createBroadcastAction, type BroadcastActionState } from "@/features/admin/actions/broadcasts.actions";

const init: BroadcastActionState = {};

/** Broadcasts 페이지의 빠른 작성 폼 (기본값 중심) */
export function AnnouncementForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction, isPending] = useActionState(createBroadcastAction, init);

  useEffect(() => {
    if (state.success) formRef.current?.reset();
  }, [state.success]);

  return (
    <form ref={formRef} action={formAction} className="admin-glass flex flex-col gap-3 p-5">
      <input name="displayType" type="hidden" value="banner" />
      <input name="color" type="hidden" value="blue" />
      <input name="priority" type="hidden" value="0" />
      <input name="startAt" type="hidden" value={new Date().toISOString()} />
      <input
        name="title"
        placeholder="공지 제목"
        required
        maxLength={100}
        className="admin-border rounded-lg border bg-transparent px-3 py-2 text-sm placeholder:admin-text-muted focus:outline-none focus:ring-1 focus:ring-[hsl(var(--admin-accent))]"
      />
      <textarea
        name="content"
        placeholder="공지 내용"
        required
        maxLength={2000}
        rows={3}
        className="admin-border rounded-lg border bg-transparent p-3 text-sm placeholder:admin-text-muted focus:outline-none focus:ring-1 focus:ring-[hsl(var(--admin-accent))]"
      />
      <label className="flex items-center gap-2 text-xs admin-text-muted">
        <input type="checkbox" name="isPinned" className="h-3.5 w-3.5" />
        상단 고정
      </label>
      {state.error && <p className="text-xs admin-danger">{state.error}</p>}
      <button
        type="submit"
        disabled={isPending}
        className="self-end rounded-lg bg-[hsl(var(--admin-accent))] px-4 py-2 text-sm font-medium text-[hsl(222_18%_9%)] hover:opacity-90 disabled:opacity-50"
      >
        {isPending ? "게시 중..." : "공지 게시"}
      </button>
    </form>
  );
}
