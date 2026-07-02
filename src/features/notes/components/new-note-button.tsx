"use client";

import { useActionState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createNoteAction, type NoteActionState } from "@/features/notes/actions/notes.actions";

const initialState: NoteActionState = {};

export function NewNoteButton() {
  const [, formAction, isPending] = useActionState(createNoteAction, initialState);

  return (
    <form action={formAction}>
      <input type="hidden" name="title" value="제목 없음" />
      <Button type="submit" size="sm" disabled={isPending} className="w-full">
        <Plus className="h-4 w-4" /> 새 노트
      </Button>
    </form>
  );
}
