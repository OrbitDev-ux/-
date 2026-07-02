import { Megaphone } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

/**
 * broadcasts 테이블에서 현재 시각 기준 유효한 공지 중
 * 가장 우선순위 높은 1건을 배너로 표시합니다.
 * broadcasts 테이블에서 활성 공지를 조회합니다.
 */
export async function AnnouncementBanner() {
  const supabase = await createClient();
  const now = new Date().toISOString();

  const { data: broadcast } = await supabase
    .from("broadcasts")
    .select("title, content, color")
    .eq("display_type", "banner")
    .lte("start_at", now)
    .or(`end_at.is.null,end_at.gt.${now}`)
    .order("is_pinned", { ascending: false })
    .order("priority", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!broadcast) return null;

  const colorMap: Record<string, string> = {
    blue:  "border-blue-500/20  bg-blue-500/5  text-blue-700  dark:text-blue-300",
    green: "border-green-500/20 bg-green-500/5 text-green-700 dark:text-green-300",
    amber: "border-amber-500/20 bg-amber-500/5 text-amber-700 dark:text-amber-300",
    red:   "border-red-500/20   bg-red-500/5   text-red-700   dark:text-red-300",
    gray:  "border-border       bg-secondary   text-foreground",
  };
  const colorClass = colorMap[broadcast.color] ?? colorMap["gray"];

  return (
    <div className={`mb-6 flex items-start gap-3 rounded-xl border px-4 py-3 ${colorClass}`}>
      <Megaphone className="mt-0.5 h-4 w-4 shrink-0" />
      <div className="text-sm">
        <span className="font-medium">{broadcast.title}</span>
        <span className="ml-2 opacity-80">{broadcast.content}</span>
      </div>
    </div>
  );
}
