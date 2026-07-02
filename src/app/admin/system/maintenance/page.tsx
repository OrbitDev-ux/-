import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { MaintenanceModeForm } from "@/features/admin/components/maintenance-mode-form";

export const metadata: Metadata = { title: "Maintenance Mode" };

export default async function MaintenanceModePage() {
  const supabase = await createClient();
  const { data: settings } = await supabase
    .from("system_settings")
    .select(
      "maintenance_enabled,maintenance_title,maintenance_message,maintenance_estimated_finish,maintenance_button_text,maintenance_button_url",
    )
    .eq("id", true)
    .single();

  return (
    <div className="flex flex-col gap-6 max-w-2xl">
      <div>
        <h1 className="text-lg font-semibold">Maintenance Mode</h1>
        <p className="mt-1 text-xs admin-text-muted">
          활성화 시 관리자를 제외한 모든 접근(로그인·회원가입 포함)이 점검 페이지로 이동합니다.
        </p>
      </div>
      <MaintenanceModeForm
        enabled={settings?.maintenance_enabled ?? false}
        title={settings?.maintenance_title ?? "서비스 점검 안내"}
        message={settings?.maintenance_message ?? ""}
        estimatedFinish={settings?.maintenance_estimated_finish ?? null}
        buttonText={settings?.maintenance_button_text ?? null}
        buttonUrl={settings?.maintenance_button_url ?? null}
      />
    </div>
  );
}
