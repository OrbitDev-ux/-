"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { fileUploadSchema, MAX_FILE_SIZE_BYTES } from "@/lib/validations/file";
import { ROUTES } from "@/constants/routes";
import { SUBJECT_NONE_VALUE } from "@/features/subjects/components/subject-select";

export interface FileActionState {
  error?: string;
}

async function getAuthenticatedUserId() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("UNAUTHENTICATED");
  return { supabase, userId: user.id };
}

export async function uploadFileAction(
  _prevState: FileActionState,
  formData: FormData,
): Promise<FileActionState> {
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { error: "업로드할 파일을 선택해주세요." };
  }

  // 입력값 검증: 클라이언트가 보낸 메타데이터를 그대로 믿지 않고 실제 File 객체 기준으로 재검증합니다.
  const rawSubjectId = formData.get("subjectId");
  const parsed = fileUploadSchema.safeParse({
    subjectId: rawSubjectId === SUBJECT_NONE_VALUE ? null : rawSubjectId,
    fileName: file.name,
    mimeType: file.type,
    sizeBytes: file.size,
  });

  if (!parsed.success) {
    return { error: parsed.error.errors[0]?.message ?? "파일 형식 또는 크기를 확인해주세요." };
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return { error: "파일은 25MB를 초과할 수 없습니다." };
  }

  const { supabase, userId } = await getAuthenticatedUserId();

  // 파일명 충돌/경로 조작 방지를 위해 서버에서 안전한 경로를 새로 생성합니다.
  const fileId = crypto.randomUUID();
  const safeName = parsed.data.fileName.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 100);
  const storagePath = `${userId}/${fileId}-${safeName}`;

  const arrayBuffer = await file.arrayBuffer();
  const { error: uploadError } = await supabase.storage
    .from("files")
    .upload(storagePath, arrayBuffer, { contentType: parsed.data.mimeType, upsert: false });

  if (uploadError) return { error: "파일 업로드에 실패했습니다." };

  const { error: insertError } = await supabase.from("files").insert({
    owner_id: userId,
    subject_id: parsed.data.subjectId,
    storage_path: storagePath,
    file_name: parsed.data.fileName,
    mime_type: parsed.data.mimeType,
    size_bytes: parsed.data.sizeBytes,
  });

  if (insertError) {
    // 메타데이터 저장 실패 시 orphan 파일이 남지 않도록 정리합니다.
    await supabase.storage.from("files").remove([storagePath]);
    return { error: "파일 정보를 저장하지 못했습니다." };
  }

  revalidatePath(ROUTES.files);
  return {};
}

export async function deleteFileAction(fileId: string, storagePath: string) {
  const { supabase, userId } = await getAuthenticatedUserId();

  const { error: storageError } = await supabase.storage.from("files").remove([storagePath]);
  if (storageError) throw new Error("파일 삭제에 실패했습니다.");

  const { error } = await supabase.from("files").delete().eq("id", fileId).eq("owner_id", userId);
  if (error) throw new Error("파일 정보를 삭제하지 못했습니다.");

  revalidatePath(ROUTES.files);
}

export async function getFileSignedUrlAction(storagePath: string): Promise<string | null> {
  const { supabase } = await getAuthenticatedUserId();
  const { data, error } = await supabase.storage
    .from("files")
    .createSignedUrl(storagePath, 60 * 5); // 5분간 유효한 서명 URL (private 버킷이므로 직접 접근 불가)

  if (error || !data) return null;
  return data.signedUrl;
}
