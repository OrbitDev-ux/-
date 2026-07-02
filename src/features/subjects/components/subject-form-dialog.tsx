"use client";

import { useActionState, useEffect, useState } from "react";
import { Plus, Pencil } from "lucide-react";
import {
  Dialog, DialogTrigger, DialogContent, DialogHeader,
  DialogTitle, DialogFooter, DialogClose,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { SUBJECT_COLOR_PRESETS } from "@/constants/subjects";
import {
  createSubjectAction, updateSubjectAction, type SubjectActionState,
} from "@/features/subjects/actions/subjects.actions";
import type { Tables } from "@/types/database.types";

const initialState: SubjectActionState = {};

interface SubjectFormDialogProps {
  subject?: Tables<"subjects">;
}

export function SubjectFormDialog({ subject }: SubjectFormDialogProps) {
  const [open, setOpen] = useState(false);
  const [color, setColor] = useState(subject?.color ?? SUBJECT_COLOR_PRESETS[0]);
  const action = subject
    ? updateSubjectAction.bind(null, subject.id)
    : createSubjectAction;
  const [state, formAction, isPending] = useActionState(action, initialState);

  useEffect(() => {
    if (state.success) setOpen(false);
  }, [state.success]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {subject ? (
          <Button variant="ghost" size="icon" aria-label="과목 수정">
            <Pencil className="h-4 w-4" />
          </Button>
        ) : (
          <Button>
            <Plus className="h-4 w-4" /> 과목 추가
          </Button>
        )}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{subject ? "과목 수정" : "새 과목"}</DialogTitle>
        </DialogHeader>
        <form action={formAction} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="name">과목명</Label>
            <Input id="name" name="name" defaultValue={subject?.name} placeholder="예: 수학" required maxLength={50} />
            {state.fieldErrors?.name && <p className="text-sm text-destructive">{state.fieldErrors.name[0]}</p>}
          </div>

          <div className="flex flex-col gap-2">
            <Label>색상</Label>
            <input type="hidden" name="color" value={color} />
            <div className="flex gap-2">
              {SUBJECT_COLOR_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  aria-label={`색상 ${preset}`}
                  onClick={() => setColor(preset)}
                  className={cn(
                    "h-7 w-7 rounded-full ring-offset-2 transition-transform",
                    color === preset && "scale-110 ring-2 ring-ring",
                  )}
                  style={{ backgroundColor: preset }}
                />
              ))}
            </div>
          </div>

          {state.error && <p className="text-sm text-destructive">{state.error}</p>}

          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">취소</Button>
            </DialogClose>
            <Button type="submit" disabled={isPending}>
              {isPending ? "저장 중..." : "저장"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
