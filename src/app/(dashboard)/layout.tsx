import { createClient } from "@/lib/supabase/server";
import { isCurrentUserAdmin } from "@/lib/auth/require-admin";
import { Sidebar } from "@/components/shared/sidebar";
import { MobileNav } from "@/components/shared/mobile-nav";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { UserMenu } from "@/components/shared/user-menu";
import { AnnouncementBanner } from "@/features/dashboard/components/announcement-banner";
import { BroadcastPopup } from "@/features/dashboard/components/broadcast-popup";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // middleware가 비인증 접근을 이미 /login으로 리다이렉트하지만,
  // 직접 접근 등 경쟁 상태에 대비해 레이아웃에서도 한 번 더 방어합니다 (defense in depth).
  if (!user) return null;

  const now = new Date().toISOString();
  const [{ data: profile }, isAdmin, popupRes] = await Promise.all([
    supabase.from("profiles").select("display_name, avatar_url").eq("id", user.id).single(),
    isCurrentUserAdmin(),
    supabase
      .from("broadcasts")
      .select("id, title, content, color, dismissible")
      .eq("display_type", "popup")
      .lte("start_at", now)
      .or(`end_at.is.null,end_at.gt.${now}`)
      .order("priority", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  const displayName = profile?.display_name ?? user.email?.split("@")[0] ?? "학생";
  const popup = popupRes.data;

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-border px-6">
          <div className="lg:hidden text-base font-semibold">StudyHub</div>
          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle />
            <UserMenu displayName={displayName} avatarUrl={profile?.avatar_url ?? null} isAdmin={isAdmin} />
          </div>
        </header>
        <main className="flex-1 px-6 py-8 pb-24 lg:pb-8">
          <AnnouncementBanner />
          {children}
        </main>
      </div>
      <MobileNav />
      {popup && (
        <BroadcastPopup
          id={popup.id}
          title={popup.title}
          content={popup.content}
          color={popup.color}
          dismissible={popup.dismissible}
        />
      )}
    </div>
  );
}
