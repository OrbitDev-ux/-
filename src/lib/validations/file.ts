import { z } from "zod";

export const ALLOWED_MIME_TYPES = [
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/webp",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "text/plain",
] as const;

export const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024; // 25MB

export const fileUploadSchema = z.object({
  subjectId: z.string().uuid().nullable().optional(),
  fileName: z.string().min(1).max(255),
  mimeType: z.enum(ALLOWED_MIME_TYPES, {
    errorMap: () => ({ message: "지원하지 않는 파일 형식입니다." }),
  }),
  sizeBytes: z
    .number()
    .positive()
    .max(MAX_FILE_SIZE_BYTES, "파일은 25MB를 초과할 수 없습니다."),
});
