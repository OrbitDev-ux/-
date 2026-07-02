"use client";

import { useActionState, useTransition, useState } from "react";
import { Plus, Trash2, Users } from "lucide-react";
import { toast } from "sonner";
import {
  toggleWhitelistModeAction,
  addWhitelistEntryAction,
  removeWhitelistEntryAction,
  type SystemActionState,
} from "@/features/admin/actions/system.actions";
import {
  AdminSection, AdminInput, AdminButton, AdminBadge, AdminToggle,
} from "@/features/admin/components/ui";
import type { Tables } from "@/types/database.types";

const init: SystemActionState = {};

interface Props {
  enabled: boolean;
  entries: Tables<"whitelist_entries">[];
}

export function WhitelistPanel({ enabled, entries }: Props) {
  const [active, setActive] = useState(enabled);
  const [isPendingToggle, startToggle] = useTransition();
  const [isPendingRemove, startRemove] = useTransition();
  const [search, setSearch] = useState("");
  const [addState, addAction, isPendingAdd] = useActionState(addWhitelistEntryAction, init);

  const handleToggle = (next: boolean) => {
    startToggle(async () => {
      const res = await toggleWhitelistModeAction(next);
      if (res.error) toast.error(res.error);
      else setActive(next);
    });
  };

  const handleRemove = (id: string) => {
    startRemove(async () => {
      try {
        await removeWhitelistEntryAction(id);
        toast.success("삭제했습니다.");
      } catch {
        toast.error("삭제에 실패했습니다.");
      }
    });
  };

  const filtered = entries.filter((e) =>
    e.email.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="flex flex-col gap-4">
      <AdminSection title="Whitelist 모드" badge={<AdminBadge variant={active ? "warning" : "default"}>{active ? "ON" : "OFF"}</AdminBadge>}>
        <AdminToggle
          checked={active}
          onChange={handleToggle}
          disabled={isPendingToggle}
          label="Whitelist 활성화"
          description="켜면 등록된 이메일만 접근 가능합니다."
        />
      </AdminSection>

      <AdminSection title="이메일 추가">
        <form action={addAction} className="flex gap-2">
          <div className="flex-1">
            <AdminInput
              name="email"
              type="email"
              placeholder="user@example.com"
              required
              error={addState.fieldErrors?.email?.[0]}
            />
          </div>
          <AdminInput name="note" placeholder="메모 (선택)" />
          <AdminButton type="submit" disabled={isPendingAdd} size="sm">
            <Plus className="h-3.5 w-3.5" />
            추가
          </AdminButton>
        </form>
        {addState.error && <p className="text-xs admin-danger">{addState.error}</p>}
      </AdminSection>

      <AdminSection title={`등록된 계정 (${entries.length})`}>
        <AdminInput
          placeholder="이메일 검색..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {filtered.length === 0 ? (
          <div className="flex items-center justify-center gap-2 py-8 admin-text-muted">
            <Users className="h-4 w-4" />
            <span className="text-xs">등록된 이메일이 없습니다.</span>
          </div>
        ) : (
          <ul className="max-h-64 divide-y admin-border overflow-y-auto rounded-lg border admin-border">
            {filtered.map((entry) => (
              <li key={entry.id} className="flex items-center justify-between px-3 py-2.5">
                <div>
                  <p className="text-sm">{entry.email}</p>
                  {entry.note && <p className="text-xs admin-text-muted">{entry.note}</p>}
                </div>
                <button
                  onClick={() => handleRemove(entry.id)}
                  disabled={isPendingRemove}
                  className="rounded-lg p-1.5 hover:bg-white/5 disabled:opacity-40"
                  aria-label="삭제"
                >
                  <Trash2 className="h-3.5 w-3.5 admin-danger" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </AdminSection>
    </div>
  );
}
