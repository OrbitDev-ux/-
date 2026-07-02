import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { EventFormDialog } from "@/features/calendar/components/event-form-dialog";
import { CalendarMonthView, UpcomingEventList } from "@/features/calendar/components/calendar-month-view";
import { getMonthRangeBounds } from "@/features/calendar/lib/month-grid";

export const metadata: Metadata = { title: "캘린더" };

interface CalendarPageProps {
  searchParams: Promise<{ y?: string; m?: string }>;
}

export default async function CalendarPage({ searchParams }: CalendarPageProps) {
  const params = await searchParams;
  const now = new Date();
  const year = params.y ? Number(params.y) : now.getFullYear();
  const month = params.m ? Number(params.m) - 1 : now.getMonth();

  const { rangeStart, rangeEnd } = getMonthRangeBounds(year, month);

  const supabase = await createClient();
  const { data: events } = await supabase
    .from("calendar_events")
    .select("*")
    .gte("start_at", rangeStart.toISOString())
    .lte("start_at", rangeEnd.toISOString())
    .order("start_at", { ascending: true });

  const prevMonth = month === 0 ? { y: year - 1, m: 12 } : { y: year, m: month };
  const nextMonth = month === 11 ? { y: year + 1, m: 1 } : { y: year, m: month + 2 };

  return (
    <>
      <PageHeader
        title="캘린더"
        description={`${year}년 ${month + 1}월`}
        action={<EventFormDialog />}
      />

      <div className="mb-4 flex items-center gap-2">
        <Button variant="outline" size="icon" asChild>
          <Link href={`?y=${prevMonth.y}&m=${prevMonth.m}`} aria-label="이전 달">
            <ChevronLeft className="h-4 w-4" />
          </Link>
        </Button>
        <Button variant="outline" size="icon" asChild>
          <Link href={`?y=${nextMonth.y}&m=${nextMonth.m}`} aria-label="다음 달">
            <ChevronRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_280px]">
        <div className="group">
          <CalendarMonthView year={year} month={month} events={events ?? []} />
        </div>
        <div>
          <h2 className="mb-3 text-sm font-semibold text-muted-foreground">이번 달 일정</h2>
          <UpcomingEventList events={events ?? []} />
        </div>
      </div>
    </>
  );
}
