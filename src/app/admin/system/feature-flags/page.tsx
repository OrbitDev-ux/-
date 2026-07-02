import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { FeatureFlagsPanel } from "@/features/admin/components/feature-flags-panel";

export const metadata: Metadata = { title: "Feature Flags" };

export default async function FeatureFlagsPage() {
  const supabase = await createClient();
  const { data: flags } = await supabase
    .from("feature_flags")
    .select("*")
    .order("key");

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-lg font-semibold">Feature Flags</h1>
        <p className="mt-1 text-xs admin-text-muted">
          코드 배포 없이 기능을 실시간으로 켜고 끌 수 있습니다.
        </p>
      </div>
      <FeatureFlagsPanel flags={flags ?? []} />
    </div>
  );
}
