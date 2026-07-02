import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/shared/page-header";
import { TodoFormDialog } from "@/features/todos/components/todo-form-dialog";
import { TodoList } from "@/features/todos/components/todo-list";

export const metadata: Metadata = { title: "할 일" };

export default async function TodosPage() {
  const supabase = await createClient();

  const [{ data: todos }, { data: subjects }] = await Promise.all([
    supabase
      .from("todos")
      .select("*")
      .order("is_completed", { ascending: true })
      .order("due_date", { ascending: true, nullsFirst: false })
      .order("priority", { ascending: true }),
    supabase.from("subjects").select("*").order("name"),
  ]);

  return (
    <>
      <PageHeader
        title="할 일"
        description="마감일과 우선순위로 할 일을 관리하세요."
        action={<TodoFormDialog subjects={subjects ?? []} />}
      />
      <TodoList todos={todos ?? []} subjects={subjects ?? []} />
    </>
  );
}
