"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { subjectSchema } from "@/lib/validations/subject";
import { ROUTES } from "@/constants/routes";

export interface SubjectActionState {
  error?: string;
  fieldErrors?: Record<string, string[]>;
  success?: boolean;
}

async function getAuthenticatedUserId() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("UNAUTHENTICATED");
  return { supabase, userId: user.id };
}

export async function createSubjectAction(
  _prevState: SubjectActionState,
  formData: FormData,
): Promise<SubjectActionState> {
  const parsed = subjectSchema.safeParse({
    name: formData.get("name"),
    color: formData.get("color"),
  });
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors };

  const { supabase, userId } = await getAuthenticatedUserId();
  const { error } = await supabase
    .from("subjects")
    .insert({ owner_id: userId, name: parsed.data.name, color: parsed.data.color });

  if (error) return { error: "과목을 추가하지 못했습니다." };

  revalidatePath(ROUTES.subjects);
  return { success: true };
}

export async function updateSubjectAction(
  subjectId: string,
  _prevState: SubjectActionState,
  formData: FormData,
): Promise<SubjectActionState> {
  const parsed = subjectSchema.safeParse({
    name: formData.get("name"),
    color: formData.get("color"),
  });
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors };

  const { supabase, userId } = await getAuthenticatedUserId();
  const { error } = await supabase
    .from("subjects")
    .update({ name: parsed.data.name, color: parsed.data.color })
    .eq("id", subjectId)
    .eq("owner_id", userId); // RLS가 이미 막아주지만, 명시적으로 한 번 더 범위를 좁힙니다.

  if (error) return { error: "과목을 수정하지 못했습니다." };

  revalidatePath(ROUTES.subjects);
  return { success: true };
}

export async function deleteSubjectAction(subjectId: string) {
  const { supabase, userId } = await getAuthenticatedUserId();
  const { error } = await supabase
    .from("subjects")
    .delete()
    .eq("id", subjectId)
    .eq("owner_id", userId);

  if (error) throw new Error("과목을 삭제하지 못했습니다.");
  revalidatePath(ROUTES.subjects);
}
