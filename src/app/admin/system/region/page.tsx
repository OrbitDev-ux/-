import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { RegionAccessForm } from "@/features/admin/components/region-access-form";

export const metadata: Metadata = { title: "Region Access" };

export default async function RegionAccessPage() {
  const supabase = await createClient();
  const { data: settings } = await supabase
    .from("system_settings")
    .select("region_access_mode, region_list")
    .eq("id", true)
    .single();

  return (
    <div className="flex flex-col gap-6 max-w-2xl">
      <div>
        <h1 className="text-lg font-semibold">Region Access</h1>
        <p className="mt-1 text-xs admin-text-muted">
          IP 기반 국가 차단·허용입니다. VPN 우회 가능성이 있으므로 보조 수단으로만 활용하세요.
        </p>
      </div>
      <RegionAccessForm
        mode={settings?.region_access_mode ?? "disabled"}
        regionList={settings?.region_list ?? []}
      />
    </div>
  );
}
