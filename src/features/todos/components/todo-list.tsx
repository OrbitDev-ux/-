"use client";

import { useTransition } from "react";
import { CheckSquare } from "lucide-react";
import { toast } from "sonner";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/shared/empty-state";
import { ConfirmDeleteButton } from "@/components/shared/confirm-delete-button";
import { TodoFormDialog } from "@/features/todos/components/todo-form-dialog";
import { toggleTodoCompletedAction, deleteTodoAction } from "@/features/todos/actions/todos.actions";
import { PRIORITY_LABEL, PRIORITY_BADGE_VARIANT } from "@/constants/priority";
import { formatShortDate, isOverdue } from "@/lib/date";
import { cn } from "@/lib/utils";
import type { Tables } from "@/types/database.types";

interface TodoListProps {
  todos: Tables<"todos">[];
  subjects: Tables<"subjects">[];
}

export function TodoList({ todos, subjects }: TodoListProps) {
  const [, startTransition] = useTransition();

  if (todos.length === 0) {
    return (
      <EmptyState
        icon={CheckSquare}
        title="할 일이 없어요"
        description="새 할 일을 추가하고 우선순위와 마감일을 정해보세요."
      />
    );
  }

  const handleToggle = (todo: Tables<"todos">) => {
    startTransition(async () => {
      try {
        await toggleTodoCompletedAction(todo.id, !todo.is_completed);
      } catch {
        toast.error("상태를 변경하지 못했습니다.");
      }
    });
  };

  const subjectById = new Map(subjects.map((s) => [s.id, s]));

  return (
    <ul className="flex flex-col divide-y divide-border rounded-xl border border-border bg-card">
      {todos.map((todo) => {
        const subject = todo.subject_id ? subjectById.get(todo.subject_id) : undefined;
        const overdue = !todo.is_completed && isOverdue(todo.due_date);

        return (
          <li key={todo.id} className="flex items-center gap-3 px-4 py-3">
            <Checkbox checked={todo.is_completed} onCheckedChange={() => handleToggle(todo)} />

            <div className="flex-1">
              <p className={cn("text-sm font-medium", todo.is_completed && "text-muted-foreground line-through")}>
                {todo.title}
              </p>
              <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                {subject && (
                  <span className="inline-flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: subject.color }} />
                    {subject.name}
                  </span>
                )}
                {todo.due_date && (
                  <span className={cn(overdue && "font-medium text-destructive")}>
                    {formatShortDate(todo.due_date)} 마감
                  </span>
                )}
              </div>
            </div>

            <Badge variant={PRIORITY_BADGE_VARIANT[todo.priority]}>{PRIORITY_LABEL[todo.priority]}</Badge>

            <div className="flex items-center">
              <TodoFormDialog subjects={subjects} todo={todo} />
              <ConfirmDeleteButton itemLabel={`'${todo.title}'`} onDelete={() => deleteTodoAction(todo.id)} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
