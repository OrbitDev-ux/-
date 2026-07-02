import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { BroadcastForm } from "@/features/admin/components/broadcast-form";
import { BroadcastList } from "@/features/admin/components/broadcast-list";

export const metadata: Metadata = { title: "Broadcasts" };

export default async function BroadcastsPage() {
  const supabase = await createClient();

  const { data: broadcasts } = await supabase
    .from("broadcasts")
    .select("*")
    .order("is_pinned", { ascending: false })
    .order("priority",  { ascending: false })
    .order("created_at", { ascending: false });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-lg font-semibold">Broadcasts</h1>
        <p className="mt-1 text-xs admin-text-muted">
          배너 또는 팝업 형태로 사용자에게 공지를 전송합니다. 시간 범위와 우선순위를 설정할 수 있습니다.
        </p>
      </div>
      <BroadcastForm />
      <BroadcastList broadcasts={broadcasts ?? []} />
    </div>
  );
}
