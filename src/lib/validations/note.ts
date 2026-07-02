import { z } from "zod";

export const noteSchema = z.object({
  title: z.string().trim().min(1, "제목을 입력해주세요.").max(200),
  subjectId: z.string().uuid().nullable().optional(),
  contentMd: z.string().max(100_000, "노트 내용이 너무 길어요."),
});

export type NoteInput = z.infer<typeof noteSchema>;
