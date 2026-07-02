import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/shared/page-header";
import { AvatarUploader } from "@/features/profile/components/avatar-uploader";
import { ProfileForm } from "@/features/profile/components/profile-form";
import { ThemeSettingCard } from "@/features/profile/components/theme-setting-card";

export const metadata: Metadata = { title: "프로필" };

export default async function ProfilePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name, avatar_url")
    .eq("id", user.id)
    .single();

  const displayName = profile?.display_name ?? "학생";

  return (
    <>
      <PageHeader title="프로필" description="개인 정보와 화면 설정을 관리하세요." />

      <div className="flex flex-col gap-8">
        <div className="flex items-center gap-4">
          <AvatarUploader displayName={displayName} avatarUrl={profile?.avatar_url ?? null} />
          <div>
            <p className="font-medium">{displayName}</p>
            <p className="text-sm text-muted-foreground">{user.email}</p>
          </div>
        </div>

        <ProfileForm displayName={displayName} email={user.email ?? ""} />
        <ThemeSettingCard />
      </div>
    </>
  );
}
