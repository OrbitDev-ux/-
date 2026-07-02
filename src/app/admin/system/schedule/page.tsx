import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { ScheduleForm } from "@/features/admin/components/schedule-form";
import { ScheduleList } from "@/features/admin/components/schedule-list";

export const metadata: Metadata = { title: "Scheduled Maintenance" };

export default async function ScheduledMaintenancePage() {
  const supabase = await createClient();

  const { data: schedules } = await supabase
    .from("maintenance_schedules")
    .select("*")
    .order("start_at", { ascending: false });

  return (
    <div className="flex flex-col gap-6 max-w-2xl">
      <div>
        <h1 className="text-lg font-semibold">Scheduled Maintenance</h1>
        <p className="mt-1 text-xs admin-text-muted">
          점검 시작/종료 시각을 미리 예약합니다. 시작 시각이 되면 자동으로 Maintenance Mode가 활성화됩니다.
        </p>
      </div>
      <ScheduleForm />
      <div>
        <h2 className="mb-3 text-sm font-medium">예약 목록</h2>
        <ScheduleList schedules={schedules ?? []} />
      </div>
    </div>
  );
}
