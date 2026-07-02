"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { examSchema } from "@/lib/validations/exam";
import { ROUTES } from "@/constants/routes";
import { SUBJECT_NONE_VALUE } from "@/features/subjects/components/subject-select";

export interface ExamActionState {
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

function parseExamForm(formData: FormData) {
  const rawSubjectId = formData.get("subjectId");
  return examSchema.safeParse({
    title: formData.get("title"),
    examDate: formData.get("examDate"),
    subjectId: rawSubjectId === SUBJECT_NONE_VALUE ? null : rawSubjectId,
  });
}

export async function createExamAction(
  _prevState: ExamActionState,
  formData: FormData,
): Promise<ExamActionState> {
  const parsed = parseExamForm(formData);
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors };

  const { supabase, userId } = await getAuthenticatedUserId();
  const { error } = await supabase.from("exams").insert({
    owner_id: userId,
    title: parsed.data.title,
    exam_date: parsed.data.examDate,
    subject_id: parsed.data.subjectId,
  });

  if (error) return { error: "시험 일정을 추가하지 못했습니다." };

  revalidatePath(ROUTES.exams);
  revalidatePath(ROUTES.dashboard);
  return { success: true };
}

export async function updateExamAction(
  examId: string,
  _prevState: ExamActionState,
  formData: FormData,
): Promise<ExamActionState> {
  const parsed = parseExamForm(formData);
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors };

  const { supabase, userId } = await getAuthenticatedUserId();
  const { error } = await supabase
    .from("exams")
    .update({
      title: parsed.data.title,
      exam_date: parsed.data.examDate,
      subject_id: parsed.data.subjectId,
    })
    .eq("id", examId)
    .eq("owner_id", userId);

  if (error) return { error: "시험 일정을 수정하지 못했습니다." };

  revalidatePath(ROUTES.exams);
  revalidatePath(ROUTES.dashboard);
  return { success: true };
}

export async function deleteExamAction(examId: string) {
  const { supabase, userId } = await getAuthenticatedUserId();
  const { error } = await supabase.from("exams").delete().eq("id", examId).eq("owner_id", userId);
  if (error) throw new Error("시험 일정을 삭제하지 못했습니다.");

  revalidatePath(ROUTES.exams);
  revalidatePath(ROUTES.dashboard);
}
