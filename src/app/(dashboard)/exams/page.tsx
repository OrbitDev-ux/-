import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/shared/page-header";
import { ExamFormDialog } from "@/features/exams/components/exam-form-dialog";
import { ExamList } from "@/features/exams/components/exam-list";

export const metadata: Metadata = { title: "시험" };

export default async function ExamsPage() {
  const supabase = await createClient();

  const [{ data: exams }, { data: subjects }] = await Promise.all([
    supabase.from("exams").select("*").order("exam_date", { ascending: true }),
    supabase.from("subjects").select("*").order("name"),
  ]);

  return (
    <>
      <PageHeader
        title="시험"
        description="시험 일정을 등록하면 D-Day를 자동으로 계산해드려요."
        action={<ExamFormDialog subjects={subjects ?? []} />}
      />
      <ExamList exams={exams ?? []} subjects={subjects ?? []} />
    </>
  );
}
