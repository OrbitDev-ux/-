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
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { SubjectSelect } from "@/features/subjects/components/subject-select";
import {
  createTodoAction, updateTodoAction, type TodoActionState,
} from "@/features/todos/actions/todos.actions";
import { PRIORITY_LABEL } from "@/constants/priority";
import type { Tables } from "@/types/database.types";

const initialState: TodoActionState = {};

interface TodoFormDialogProps {
  subjects: Tables<"subjects">[];
  todo?: Tables<"todos">;
}

export function TodoFormDialog({ subjects, todo }: TodoFormDialogProps) {
  const [open, setOpen] = useState(false);
  const action = todo ? updateTodoAction.bind(null, todo.id) : createTodoAction;
  const [state, formAction, isPending] = useActionState(action, initialState);

  useEffect(() => {
    if (state.success) setOpen(false);
  }, [state.success]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {todo ? (
          <Button variant="ghost" size="icon" aria-label="할 일 수정">
            <Pencil className="h-4 w-4" />
          </Button>
        ) : (
          <Button>
            <Plus className="h-4 w-4" /> 할 일 추가
          </Button>
        )}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{todo ? "할 일 수정" : "새 할 일"}</DialogTitle>
        </DialogHeader>
        <form action={formAction} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="title">할 일</Label>
            <Input id="title" name="title" defaultValue={todo?.title} placeholder="예: 수학 3단원 문제풀이" required maxLength={200} />
            {state.fieldErrors?.title && <p className="text-sm text-destructive">{state.fieldErrors.title[0]}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label>우선순위</Label>
              <Select name="priority" defaultValue={String(todo?.priority ?? 2)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(PRIORITY_LABEL).map(([value, label]) => (
                    <SelectItem key={value} value={value}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="dueDate">마감일</Label>
              <Input id="dueDate" name="dueDate" type="date" defaultValue={todo?.due_date ?? ""} />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Label>과목</Label>
            <SubjectSelect subjects={subjects} name="subjectId" defaultValue={todo?.subject_id} />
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
