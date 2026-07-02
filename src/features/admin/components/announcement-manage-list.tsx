"use client";

import { useTransition } from "react";
import { Pin, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteBroadcastAction } from "@/features/admin/actions/broadcasts.actions";
import { formatShortDate } from "@/lib/date";
import type { Tables } from "@/types/database.types";

interface AnnouncementManageListProps {
  broadcasts: Tables<"broadcasts">[];
}

export function AnnouncementManageList({ broadcasts }: AnnouncementManageListProps) {
  const [isPending, startTransition] = useTransition();

  if (broadcasts.length === 0) {
    return <p className="admin-glass p-5 text-sm admin-text-muted">등록된 공지사항이 없습니다.</p>;
  }

  const handleDelete = (id: string) => {
    startTransition(async () => {
      try {
        await deleteBroadcastAction(id);
        toast.success("삭제했습니다.");
      } catch {
        toast.error("삭제에 실패했습니다.");
      }
    });
  };

  return (
    <ul className="flex flex-col gap-3">
      {broadcasts.map((a) => (
        <li key={a.id} className="admin-glass flex items-start justify-between gap-4 p-4">
          <div>
            <div className="flex items-center gap-2">
              {a.is_pinned && <Pin className="h-3.5 w-3.5 admin-accent" />}
              <p className="text-sm font-medium">{a.title}</p>
            </div>
            <p className="mt-1 whitespace-pre-line text-sm admin-text-muted">{a.content}</p>
            <p className="mt-2 text-xs admin-text-muted">{formatShortDate(a.created_at)}</p>
          </div>
          <button
            onClick={() => handleDelete(a.id)}
            disabled={isPending}
            aria-label="공지 삭제"
            className="shrink-0 rounded-lg p-2 hover:bg-white/5 disabled:opacity-50"
          >
            <Trash2 className="h-4 w-4 admin-danger" />
          </button>
        </li>
      ))}
    </ul>
  );
}
