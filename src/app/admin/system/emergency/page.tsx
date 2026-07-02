import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { EmergencyShutdownPanel } from "@/features/admin/components/emergency-shutdown-panel";

export const metadata: Metadata = { title: "Emergency Shutdown" };

export default async function EmergencyShutdownPage() {
  const supabase = await createClient();
  const { data: settings } = await supabase
    .from("system_settings")
    .select("emergency_shutdown_enabled")
    .eq("id", true)
    .single();

  return (
    <div className="flex flex-col gap-6 max-w-2xl">
      <div>
        <h1 className="text-lg font-semibold">Emergency Shutdown</h1>
        <p className="mt-1 text-xs admin-text-muted">
          DB 장애·보안 침해 등 긴급 상황에서 서비스 전체를 즉시 차단합니다. 관리자만 접근 가능합니다.
        </p>
      </div>
      <EmergencyShutdownPanel enabled={settings?.emergency_shutdown_enabled ?? false} />
    </div>
  );
}
