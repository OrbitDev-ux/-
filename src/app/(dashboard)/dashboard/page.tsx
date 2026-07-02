import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/shared/page-header";
import { TodaysTodosWidget } from "@/features/dashboard/components/todays-todos-widget";
import { UpcomingExamsWidget } from "@/features/dashboard/components/upcoming-exams-widget";
import { TodaysScheduleWidget } from "@/features/dashboard/components/todays-schedule-widget";
import { QuickMemoWidget } from "@/features/dashboard/components/quick-memo-widget";

export const metadata: Metadata = { title: "대시보드" };

function todayRange() {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date();
  end.setHours(23, 59, 59, 999);
  return { startIso: start.toISOString(), endIso: end.toISOString(), todayDate: start.toISOString().slice(0, 10) };
}

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { startIso, endIso, todayDate } = todayRange();

  // 위젯별 데이터를 병렬로 가져와 Waterfall을 방지합니다 (성능).
  const [todosRes, examsRes, eventsRes, memoRes, profileRes] = await Promise.all([
    supabase.from("todos").select("*").eq("due_date", todayDate).order("priority"),
    supabase.from("exams").select("*").gte("exam_date", todayDate).order("exam_date").limit(5),
    supabase.from("calendar_events").select("*").gte("start_at", startIso).lte("start_at", endIso).order("start_at"),
    supabase.from("quick_memos").select("content").eq("owner_id", user.id).maybeSingle(),
    supabase.from("profiles").select("display_name").eq("id", user.id).single(),
  ]);

  const greetingName = profileRes.data?.display_name ?? "학생";

  return (
    <>
      <PageHeader title={`안녕하세요, ${greetingName}님`} description="오늘의 학습 현황을 한눈에 확인하세요." />

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
        <TodaysScheduleWidget events={eventsRes.data ?? []} />
        <TodaysTodosWidget todos={todosRes.data ?? []} />
        <UpcomingExamsWidget exams={examsRes.data ?? []} />
        <QuickMemoWidget initialContent={memoRes.data?.content ?? ""} />
      </div>
    </>
  );
}
