import Link from "next/link";
import { CalendarDays } from "lucide-react";
import { format } from "date-fns";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { ROUTES } from "@/constants/routes";
import type { Tables } from "@/types/database.types";

interface TodaysScheduleWidgetProps {
  events: Tables<"calendar_events">[];
}

export function TodaysScheduleWidget({ events }: TodaysScheduleWidgetProps) {
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle className="flex items-center gap-2">
          <CalendarDays className="h-4 w-4 text-primary" /> 오늘 일정
        </CardTitle>
        <Link href={ROUTES.calendar} className="text-xs text-muted-foreground hover:text-foreground">전체보기</Link>
      </CardHeader>
      <CardContent>
        {events.length === 0 ? (
          <p className="text-sm text-muted-foreground">오늘 등록된 일정이 없어요.</p>
        ) : (
          <ul className="flex flex-col gap-2.5">
            {events.map((event) => (
              <li key={event.id} className="flex items-center gap-3">
                <span className="w-12 shrink-0 text-xs text-muted-foreground">
                  {event.all_day ? "종일" : format(new Date(event.start_at), "HH:mm")}
                </span>
                <span className="text-sm">{event.title}</span>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
