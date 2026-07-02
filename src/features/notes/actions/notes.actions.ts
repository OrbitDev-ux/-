"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { noteSchema } from "@/lib/validations/note";
import { ROUTES } from "@/constants/routes";
import { SUBJECT_NONE_VALUE } from "@/features/subjects/components/subject-select";

export interface NoteActionState {
  error?: string;
  fieldErrors?: Record<string, string[]>;
}

async function getAuthenticatedUserId() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("UNAUTHENTICATED");
  return { supabase, userId: user.id };
}

export async function createNoteAction(
  _prevState: NoteActionState,
  formData: FormData,
): Promise<NoteActionState> {
  const rawSubjectId = formData.get("subjectId");
  const parsed = noteSchema.safeParse({
    title: formData.get("title"),
    subjectId: rawSubjectId === SUBJECT_NONE_VALUE ? null : rawSubjectId,
    contentMd: "",
  });
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors };

  const { supabase, userId } = await getAuthenticatedUserId();
  const { data, error } = await supabase
    .from("notes")
    .insert({ owner_id: userId, title: parsed.data.title, subject_id: parsed.data.subjectId })
    .select("id")
    .single();

  if (error || !data) return { error: "노트를 만들지 못했습니다." };

  revalidatePath(ROUTES.notes);
  redirect(ROUTES.note(data.id));
}

/**
 * 자동저장 전용 액션. 폼 제출(useActionState)이 아니라 debounce된 호출에서
 * 직접 사용되므로 단순 결과 객체만 반환합니다.
 */
export async function autosaveNoteAction(input: {
  noteId: string;
  title: string;
  contentMd: string;
}): Promise<{ ok: boolean }> {
  const parsed = noteSchema.safeParse({
    title: input.title || "제목 없음",
    contentMd: input.contentMd,
  });
  if (!parsed.success) return { ok: false };

  const { supabase, userId } = await getAuthenticatedUserId();
  const { error } = await supabase
    .from("notes")
    .update({ title: parsed.data.title, content_md: parsed.data.contentMd })
    .eq("id", input.noteId)
    .eq("owner_id", userId);

  if (error) return { ok: false };

  revalidatePath(ROUTES.notes);
  return { ok: true };
}

export async function deleteNoteAction(noteId: string) {
  const { supabase, userId } = await getAuthenticatedUserId();
  const { error } = await supabase.from("notes").delete().eq("id", noteId).eq("owner_id", userId);
  if (error) throw new Error("노트를 삭제하지 못했습니다.");

  revalidatePath(ROUTES.notes);
  // 이 함수 내부에서 redirect()를 호출하지 않습니다. 호출부(NoteEditor)가
  // ConfirmDeleteButton의 try/catch 안에서 이 액션을 실행하는데, Next.js의
  // redirect()는 내부적으로 예외를 던지는 방식으로 동작해 catch에 걸려
  // "삭제 실패" 토스트가 잘못 뜨는 문제가 있었습니다. 네비게이션은 클라이언트에서 처리합니다.
}
