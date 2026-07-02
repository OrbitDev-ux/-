import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { KillSwitchesPanel } from "@/features/admin/components/kill-switches-panel";

export const metadata: Metadata = { title: "Kill Switches" };

export default async function KillSwitchesPage() {
  const supabase = await createClient();
  const { data: switches } = await supabase
    .from("kill_switches")
    .select("*")
    .order("key");

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-lg font-semibold">Kill Switches</h1>
        <p className="mt-1 text-xs admin-text-muted">
          장애 발생 시 특정 기능을 즉시 차단합니다. killed=ON 이면 해당 기능이 비활성화됩니다.
        </p>
      </div>
      <KillSwitchesPanel switches={switches ?? []} />
    </div>
  );
}
