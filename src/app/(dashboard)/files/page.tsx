import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/shared/page-header";
import { FileUploadDialog } from "@/features/files/components/file-upload-dialog";
import { FileList } from "@/features/files/components/file-list";

export const metadata: Metadata = { title: "자료" };

export default async function FilesPage() {
  const supabase = await createClient();

  const [{ data: files }, { data: subjects }] = await Promise.all([
    supabase.from("files").select("*").order("created_at", { ascending: false }),
    supabase.from("subjects").select("*").order("name"),
  ]);

  return (
    <>
      <PageHeader
        title="자료"
        description="PDF, 이미지, 문서를 업로드하고 보관하세요. (최대 25MB)"
        action={<FileUploadDialog subjects={subjects ?? []} />}
      />
      <FileList files={files ?? []} subjects={subjects ?? []} />
    </>
  );
}
