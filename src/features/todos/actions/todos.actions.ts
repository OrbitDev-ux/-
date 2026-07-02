"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { todoSchema } from "@/lib/validations/todo";
import { ROUTES } from "@/constants/routes";
import { SUBJECT_NONE_VALUE } from "@/features/subjects/components/subject-select";

export interface TodoActionState {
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

function parseTodoForm(formData: FormData) {
  const rawSubjectId = formData.get("subjectId");
  return todoSchema.safeParse({
    title: formData.get("title"),
    priority: formData.get("priority"),
    dueDate: formData.get("dueDate") || null,
    subjectId: rawSubjectId === SUBJECT_NONE_VALUE ? null : rawSubjectId,
  });
}

export async function createTodoAction(
  _prevState: TodoActionState,
  formData: FormData,
): Promise<TodoActionState> {
  const parsed = parseTodoForm(formData);
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors };

  const { supabase, userId } = await getAuthenticatedUserId();
  const { error } = await supabase.from("todos").insert({
    owner_id: userId,
    title: parsed.data.title,
    priority: parsed.data.priority,
    due_date: parsed.data.dueDate,
    subject_id: parsed.data.subjectId,
  });

  if (error) return { error: "할 일을 추가하지 못했습니다." };

  revalidatePath(ROUTES.todos);
  revalidatePath(ROUTES.dashboard);
  return { success: true };
}

export async function updateTodoAction(
  todoId: string,
  _prevState: TodoActionState,
  formData: FormData,
): Promise<TodoActionState> {
  const parsed = parseTodoForm(formData);
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors };

  const { supabase, userId } = await getAuthenticatedUserId();
  const { error } = await supabase
    .from("todos")
    .update({
      title: parsed.data.title,
      priority: parsed.data.priority,
      due_date: parsed.data.dueDate,
      subject_id: parsed.data.subjectId,
    })
    .eq("id", todoId)
    .eq("owner_id", userId);

  if (error) return { error: "할 일을 수정하지 못했습니다." };

  revalidatePath(ROUTES.todos);
  revalidatePath(ROUTES.dashboard);
  return { success: true };
}

export async function toggleTodoCompletedAction(todoId: string, isCompleted: boolean) {
  const { supabase, userId } = await getAuthenticatedUserId();
  const { error } = await supabase
    .from("todos")
    .update({ is_completed: isCompleted })
    .eq("id", todoId)
    .eq("owner_id", userId);

  if (error) throw new Error("할 일 상태를 변경하지 못했습니다.");

  revalidatePath(ROUTES.todos);
  revalidatePath(ROUTES.dashboard);
}

export async function deleteTodoAction(todoId: string) {
  const { supabase, userId } = await getAuthenticatedUserId();
  const { error } = await supabase.from("todos").delete().eq("id", todoId).eq("owner_id", userId);
  if (error) throw new Error("할 일을 삭제하지 못했습니다.");

  revalidatePath(ROUTES.todos);
  revalidatePath(ROUTES.dashboard);
}
