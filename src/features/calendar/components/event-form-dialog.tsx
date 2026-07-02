"use client";

import { useActionState, useEffect, useState } from "react";
import { format } from "date-fns";
import { Plus, Pencil } from "lucide-react";
import {
  Dialog, DialogTrigger, DialogContent, DialogHeader,
  DialogTitle, DialogFooter, DialogClose,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  createCalendarEventAction, updateCalendarEventAction, type CalendarEventActionState,
} from "@/features/calendar/actions/calendar.actions";
import type { Tables } from "@/types/database.types";

const initialState: CalendarEventActionState = {};

function toLocalInputValue(date: Date) {
  return format(date, "yyyy-MM-dd'T'HH:mm");
}

interface EventFormDialogProps {
  event?: Tables<"calendar_events">;
  defaultDate?: Date;
  trigger?: React.ReactNode;
}

export function EventFormDialog({ event, defaultDate, trigger }: EventFormDialogProps) {
  const [open, setOpen] = useState(false);
  const action = event ? updateCalendarEventAction.bind(null, event.id) : createCalendarEventAction;
  const [state, formAction, isPending] = useActionState(action, initialState);

  useEffect(() => {
    if (state.success) setOpen(false);
  }, [state.success]);

  const baseDate = defaultDate ?? new Date();
  const defaultStart = event ? new Date(event.start_at) : new Date(baseDate.setHours(9, 0));
  const defaultEnd = event ? new Date(event.end_at) : new Date(baseDate.setHours(10, 0));

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger ?? (event ? (
          <Button variant="ghost" size="icon" aria-label="일정 수정">
            <Pencil className="h-4 w-4" />
          </Button>
        ) : (
          <Button>
            <Plus className="h-4 w-4" /> 일정 추가
          </Button>
        ))}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{event ? "일정 수정" : "새 일정"}</DialogTitle>
        </DialogHeader>
        <form action={formAction} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="title">제목</Label>
            <Input id="title" name="title" defaultValue={event?.title} placeholder="예: 스터디 모임" required maxLength={200} />
            {state.fieldErrors?.title && <p className="text-sm text-destructive">{state.fieldErrors.title[0]}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="startAt">시작</Label>
              <Input id="startAt" name="startAt" type="datetime-local" defaultValue={toLocalInputValue(defaultStart)} required />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="endAt">종료</Label>
              <Input id="endAt" name="endAt" type="datetime-local" defaultValue={toLocalInputValue(defaultEnd)} required />
              {state.fieldErrors?.endAt && <p className="text-sm text-destructive">{state.fieldErrors.endAt[0]}</p>}
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm">
            <Checkbox name="allDay" defaultChecked={event?.all_day} />
            종일 일정
          </label>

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
