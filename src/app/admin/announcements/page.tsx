import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { AnnouncementForm } from "@/features/admin/components/announcement-form";
import { AnnouncementManageList } from "@/features/admin/components/announcement-manage-list";

export const metadata: Metadata = { title: "공지사항 관리" };

export default async function AdminAnnouncementsPage() {
  const supabase = await createClient();
  const now = new Date().toISOString();
  const { data: broadcasts } = await supabase
    .from("broadcasts")
    .select("*")
    .order("is_pinned", { ascending: false })
    .order("priority", { ascending: false })
    .order("created_at", { ascending: false });

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-xl font-semibold">공지사항</h1>
        <p className="mt-1 text-sm admin-text-muted">
          학생들에게 보여줄 공지를 작성하고 관리하세요. 더 세밀한 설정은
          <a href="/admin/system/broadcasts" className="ml-1 admin-accent underline">Broadcasts</a>에서 하세요.
        </p>
      </div>
      <AnnouncementForm />
      <AnnouncementManageList broadcasts={broadcasts ?? []} />
    </div>
  );
}
