"use client";

import Link from "next/link";
import { FileText } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { cn } from "@/lib/utils";
import { ROUTES } from "@/constants/routes";
import { formatShortDate } from "@/lib/date";
import type { Tables } from "@/types/database.types";

interface NoteListProps {
  notes: Tables<"notes">[];
  activeNoteId?: string;
}

export function NoteList({ notes, activeNoteId }: NoteListProps) {
  if (notes.length === 0) {
    return (
      <EmptyState
        icon={FileText}
        title="노트가 없어요"
        description="새 노트를 만들어 수업 내용을 정리해보세요."
      />
    );
  }

  return (
    <ul className="flex flex-col gap-1">
      {notes.map((note) => (
        <li key={note.id}>
          <Link
            href={ROUTES.note(note.id)}
            className={cn(
              "block rounded-lg px-3 py-2.5 transition-colors",
              note.id === activeNoteId ? "bg-primary/10" : "hover:bg-secondary",
            )}
          >
            <p className="truncate text-sm font-medium">{note.title || "제목 없음"}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">{formatShortDate(note.updated_at)} 수정</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
