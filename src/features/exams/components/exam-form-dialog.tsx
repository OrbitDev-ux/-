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
import { SubjectSelect } from "@/features/subjects/components/subject-select";
import {
  createExamAction, updateExamAction, type ExamActionState,
} from "@/features/exams/actions/exams.actions";
import type { Tables } from "@/types/database.types";

const initialState: ExamActionState = {};

interface ExamFormDialogProps {
  subjects: Tables<"subjects">[];
  exam?: Tables<"exams">;
}

export function ExamFormDialog({ subjects, exam }: ExamFormDialogProps) {
  const [open, setOpen] = useState(false);
  const action = exam ? updateExamAction.bind(null, exam.id) : createExamAction;
  const [state, formAction, isPending] = useActionState(action, initialState);

  useEffect(() => {
    if (state.success) setOpen(false);
  }, [state.success]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {exam ? (
          <Button variant="ghost" size="icon" aria-label="시험 수정">
            <Pencil className="h-4 w-4" />
          </Button>
        ) : (
          <Button>
            <Plus className="h-4 w-4" /> 시험 추가
          </Button>
        )}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{exam ? "시험 일정 수정" : "새 시험 일정"}</DialogTitle>
        </DialogHeader>
        <form action={formAction} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="title">시험명</Label>
            <Input id="title" name="title" defaultValue={exam?.title} placeholder="예: 1학기 중간고사" required maxLength={200} />
            {state.fieldErrors?.title && <p className="text-sm text-destructive">{state.fieldErrors.title[0]}</p>}
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="examDate">시험 날짜</Label>
            <Input id="examDate" name="examDate" type="date" defaultValue={exam?.exam_date ?? ""} required />
            {state.fieldErrors?.examDate && <p className="text-sm text-destructive">{state.fieldErrors.examDate[0]}</p>}
          </div>

          <div className="flex flex-col gap-2">
            <Label>과목</Label>
            <SubjectSelect subjects={subjects} name="subjectId" defaultValue={exam?.subject_id} />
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
