import { z } from "zod";

export const examSchema = z.object({
  title: z.string().trim().min(1, "시험명을 입력해주세요.").max(200),
  subjectId: z.string().uuid().nullable().optional(),
  examDate: z.string().min(1, "시험 날짜를 선택해주세요."),
});

export type ExamInput = z.infer<typeof examSchema>;
