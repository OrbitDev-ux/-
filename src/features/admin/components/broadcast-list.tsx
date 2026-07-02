"use client";

import { useTransition } from "react";
import { Pin, Trash2, Clock } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { deleteBroadcastAction } from "@/features/admin/actions/broadcasts.actions";
import { AdminBadge } from "@/features/admin/components/ui";
import type { Tables } from "@/types/database.types";

const COLOR_DOT: Record<string, string> = {
  blue:  "bg-blue-400",
  green: "bg-emerald-400",
  amber: "bg-amber-400",
  red:   "bg-red-400",
  gray:  "bg-zinc-500",
};

interface BroadcastListProps {
  broadcasts: Tables<"broadcasts">[];
}

export function BroadcastList({ broadcasts }: BroadcastListProps) {
  const [isPending, startTransition] = useTransition();

  const handleDelete = (id: string) => {
    startTransition(async () => {
      try {
        await deleteBroadcastAction(id);
        toast.success("공지를 삭제했습니다.");
      } catch {
        toast.error("삭제에 실패했습니다.");
      }
    });
  };

  if (broadcasts.length === 0) {
    return (
      <div className="admin-glass flex items-center justify-center py-10">
        <p className="text-sm admin-text-muted">등록된 공지가 없습니다.</p>
      </div>
    );
  }

  const now = new Date();

  return (
    <ul className="flex flex-col gap-3">
      {broadcasts.map((b) => {
        const isActive =
          new Date(b.start_at) <= now && (!b.end_at || new Date(b.end_at) > now);

        return (
          <li key={b.id} className="admin-glass flex items-start gap-4 p-4">
            <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${COLOR_DOT[b.color] ?? "bg-zinc-500"}`} />
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                {b.is_pinned && <Pin className="h-3.5 w-3.5 admin-accent" />}
                <p className="text-sm font-medium">{b.title}</p>
                <AdminBadge variant={isActive ? "success" : "default"}>
                  {isActive ? "게시 중" : "비활성"}
                </AdminBadge>
                <AdminBadge variant="default">{b.display_type}</AdminBadge>
              </div>
              <p className="mt-1 text-xs admin-text-muted line-clamp-2">{b.content}</p>
              <div className="mt-2 flex flex-wrap items-center gap-3 text-xs admin-text-muted">
                <span className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {format(new Date(b.start_at), "yy/MM/dd HH:mm")}
                  {b.end_at && ` ~ ${format(new Date(b.end_at), "yy/MM/dd HH:mm")}`}
                </span>
                <span>우선순위 {b.priority}</span>
              </div>
            </div>
            <button
              onClick={() => handleDelete(b.id)}
              disabled={isPending}
              aria-label="삭제"
              className="shrink-0 rounded-lg p-1.5 hover:bg-white/5 disabled:opacity-40"
            >
              <Trash2 className="h-4 w-4 admin-danger" />
            </button>
          </li>
        );
      })}
    </ul>
  );
}
