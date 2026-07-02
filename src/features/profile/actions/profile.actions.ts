"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { profileSchema } from "@/lib/validations/profile";
import { ROUTES } from "@/constants/routes";

export interface ProfileActionState {
  error?: string;
  fieldErrors?: Record<string, string[]>;
  success?: boolean;
}

const ALLOWED_AVATAR_TYPES = ["image/png", "image/jpeg", "image/webp"];
const MAX_AVATAR_SIZE = 5 * 1024 * 1024; // 5MB

async function getAuthenticatedUser() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("UNAUTHENTICATED");
  return { supabase, userId: user.id };
}

export async function updateProfileAction(
  _prevState: ProfileActionState,
  formData: FormData,
): Promise<ProfileActionState> {
  const parsed = profileSchema.safeParse({ displayName: formData.get("displayName") });
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors };

  const { supabase, userId } = await getAuthenticatedUser();
  const { error } = await supabase
    .from("profiles")
    .update({ display_name: parsed.data.displayName })
    .eq("id", userId);

  if (error) return { error: "프로필을 수정하지 못했습니다." };

  revalidatePath(ROUTES.profile, "layout");
  return { success: true };
}

export async function updateAvatarAction(formData: FormData): Promise<{ error?: string }> {
  const file = formData.get("avatar");
  if (!(file instanceof File) || file.size === 0) {
    return { error: "이미지를 선택해주세요." };
  }
  if (!ALLOWED_AVATAR_TYPES.includes(file.type)) {
    return { error: "PNG, JPEG, WEBP 이미지만 업로드할 수 있습니다." };
  }
  if (file.size > MAX_AVATAR_SIZE) {
    return { error: "이미지는 5MB를 초과할 수 없습니다." };
  }

  const { supabase, userId } = await getAuthenticatedUser();
  const ext = file.type.split("/")[1];
  const path = `${userId}/avatar.${ext}`;

  const arrayBuffer = await file.arrayBuffer();
  const { error: uploadError } = await supabase.storage
    .from("avatars")
    .upload(path, arrayBuffer, { contentType: file.type, upsert: true });

  if (uploadError) return { error: "아바타 업로드에 실패했습니다." };

  const { data: publicUrlData } = supabase.storage.from("avatars").getPublicUrl(path);
  // 캐시 무효화를 위해 쿼리스트링에 타임스탬프를 붙입니다 (같은 경로라도 새 이미지로 갱신).
  const avatarUrl = `${publicUrlData.publicUrl}?t=${Date.now()}`;

  const { error: updateError } = await supabase
    .from("profiles")
    .update({ avatar_url: avatarUrl })
    .eq("id", userId);

  if (updateError) return { error: "프로필 사진 저장에 실패했습니다." };

  revalidatePath(ROUTES.profile, "layout");
  return {};
}

export async function updateThemePreferenceAction(theme: "light" | "dark" | "system") {
  const { supabase, userId } = await getAuthenticatedUser();
  await supabase.from("profiles").update({ theme }).eq("id", userId);
}
