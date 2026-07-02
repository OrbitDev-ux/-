import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/shared/page-header";
import { SubjectFormDialog } from "@/features/subjects/components/subject-form-dialog";
import { SubjectList } from "@/features/subjects/components/subject-list";

export const metadata: Metadata = { title: "과목" };

export default async function SubjectsPage() {
  const supabase = await createClient();
  const { data: subjects } = await supabase
    .from("subjects")
    .select("*")
    .order("created_at", { ascending: true });

  return (
    <>
      <PageHeader
        title="과목"
        description="할 일·시험·노트를 분류할 과목을 관리하세요."
        action={<SubjectFormDialog />}
      />
      <SubjectList subjects={subjects ?? []} />
    </>
  );
}
