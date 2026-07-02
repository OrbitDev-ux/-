import type { Metadata } from "next";
import { Wrench } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "점검 중" };

export default async function MaintenancePage() {
  const supabase = await createClient();

  const { data: settings } = await supabase
    .from("system_settings")
    .select(
      "maintenance_title, maintenance_message, maintenance_estimated_finish, maintenance_button_text, maintenance_button_url",
    )
    .eq("id", true)
    .maybeSingle();

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-secondary">
        <Wrench className="h-6 w-6 text-muted-foreground" />
      </div>
      <h1 className="text-xl font-semibold">
        {settings?.maintenance_title ?? "서비스 점검 안내"}
      </h1>
      <p className="max-w-sm text-sm text-muted-foreground">
        {settings?.maintenance_message ?? "더 나은 서비스를 위해 점검을 진행하고 있습니다."}
      </p>
      {settings?.maintenance_estimated_finish && (
        <p className="text-xs text-muted-foreground">
          예상 완료:{" "}
          {new Date(settings.maintenance_estimated_finish).toLocaleString("ko-KR")}
        </p>
      )}
      {settings?.maintenance_button_text && settings?.maintenance_button_url && (
        <a
          href={settings.maintenance_button_url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 rounded-lg border border-border px-4 py-2 text-sm hover:bg-secondary"
        >
          {settings.maintenance_button_text}
        </a>
      )}
    </main>
  );
}
