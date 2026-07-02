import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { WhitelistPanel } from "@/features/admin/components/whitelist-panel";

export const metadata: Metadata = { title: "Whitelist" };

export default async function WhitelistPage() {
  const [supabase, adminClient] = [await createClient(), createAdminClient()];

  const [settingsRes, entriesRes] = await Promise.all([
    supabase.from("system_settings").select("whitelist_enabled").eq("id", true).single(),
    adminClient.from("whitelist_entries").select("*").order("created_at", { ascending: false }),
  ]);

  return (
    <div className="flex flex-col gap-6 max-w-2xl">
      <div>
        <h1 className="text-lg font-semibold">Whitelist Mode</h1>
        <p className="mt-1 text-xs admin-text-muted">
          활성화 시 등록된 이메일만 로그인·서비스 이용이 가능합니다.
        </p>
      </div>
      <WhitelistPanel
        enabled={settingsRes.data?.whitelist_enabled ?? false}
        entries={entriesRes.data ?? []}
      />
    </div>
  );
}
