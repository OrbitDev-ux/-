import { z } from "zod";

export const subjectSchema = z.object({
  name: z.string().trim().min(1, "과목명을 입력해주세요.").max(50),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/, "올바른 색상 코드가 아닙니다."),
});

export type SubjectInput = z.infer<typeof subjectSchema>;
