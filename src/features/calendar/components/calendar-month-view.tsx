"use client";

import { useMemo } from "react";
import { isSameDay, format } from "date-fns";
import { getMonthGrid } from "@/features/calendar/lib/month-grid";
import { EventFormDialog } from "@/features/calendar/components/event-form-dialog";
import { ConfirmDeleteButton } from "@/components/shared/confirm-delete-button";
import { deleteCalendarEventAction } from "@/features/calendar/actions/calendar.actions";
import { cn } from "@/lib/utils";
import type { Tables } from "@/types/database.types";

const WEEKDAY_LABELS = ["일", "월", "화", "수", "목", "금", "토"];

interface CalendarMonthViewProps {
  year: number;
  month: number; // 0-indexed
  events: Tables<"calendar_events">[];
}

export function CalendarMonthView({ year, month, events }: CalendarMonthViewProps) {
  const days = useMemo(() => getMonthGrid(year, month), [year, month]);

  const eventsByDay = (day: Date) =>
    events.filter((event) => isSameDay(new Date(event.start_at), day));

  return (
    <div className="overflow-hidden rounded-xl border border-border">
      <div className="grid grid-cols-7 border-b border-border bg-secondary/50 text-center text-xs font-medium text-muted-foreground">
        {WEEKDAY_LABELS.map((label) => (
          <div key={label} className="py-2">{label}</div>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {days.map(({ date, isCurrentMonth, isToday }) => {
          const dayEvents = eventsByDay(date);
          return (
            <div
              key={date.toISOString()}
              className={cn(
                "min-h-28 border-b border-r border-border p-1.5 last:border-r-0",
                !isCurrentMonth && "bg-muted/30",
              )}
            >
              <div className="flex items-center justify-between">
                <span
                  className={cn(
                    "flex h-6 w-6 items-center justify-center rounded-full text-xs",
                    isToday && "bg-primary font-semibold text-primary-foreground",
                    !isCurrentMonth && "text-muted-foreground/50",
                  )}
                >
                  {format(date, "d")}
                </span>
                <EventFormDialog
                  defaultDate={date}
                  trigger={
                    <button className="text-[11px] text-muted-foreground opacity-0 hover:text-primary group-hover:opacity-100" aria-label="일정 추가">
                      +
                    </button>
                  }
                />
              </div>

              <div className="mt-1 flex flex-col gap-1">
                {dayEvents.slice(0, 3).map((event) => (
                  <EventFormDialog
                    key={event.id}
                    event={event}
                    trigger={
                      <button
                        className="w-full truncate rounded bg-primary/10 px-1.5 py-0.5 text-left text-[11px] font-medium text-primary hover:bg-primary/20"
                        title={event.title}
                      >
                        {event.title}
                      </button>
                    }
                  />
                ))}
                {dayEvents.length > 3 && (
                  <span className="text-[11px] text-muted-foreground">+{dayEvents.length - 3}개 더보기</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface UpcomingEventListProps {
  events: Tables<"calendar_events">[];
}

/** 모바일/사이드 패널용 — 다가오는 일정을 시간순 목록으로 보여줍니다. */
export function UpcomingEventList({ events }: UpcomingEventListProps) {
  if (events.length === 0) {
    return <p className="text-sm text-muted-foreground">다가오는 일정이 없어요.</p>;
  }

  return (
    <ul className="flex flex-col gap-2">
      {events.map((event) => (
        <li key={event.id} className="flex items-center justify-between rounded-lg border border-border px-3 py-2">
          <div>
            <p className="text-sm font-medium">{event.title}</p>
            <p className="text-xs text-muted-foreground">
              {format(new Date(event.start_at), "M/d (EEE) HH:mm")}
            </p>
          </div>
          <div className="flex items-center">
            <EventFormDialog event={event} />
            <ConfirmDeleteButton itemLabel={`'${event.title}'`} onDelete={() => deleteCalendarEventAction(event.id)} />
          </div>
        </li>
      ))}
    </ul>
  );
}
