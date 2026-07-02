"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { ROUTES } from "@/constants/routes";

const MAX_MEMO_LENGTH = 2000;

export async function saveQuickMemoAction(content: string): Promise<{ ok: boolean }> {
  if (content.length > MAX_MEMO_LENGTH) return { ok: false };

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false };

  const { error } = await supabase
    .from("quick_memos")
    .upsert({ owner_id: user.id, content }, { onConflict: "owner_id" });

  if (error) return { ok: false };

  revalidatePath(ROUTES.dashboard);
  return { ok: true };
}
