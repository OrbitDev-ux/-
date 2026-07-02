import { z } from "zod";

export const todoSchema = z.object({
  title: z.string().trim().min(1, "할 일을 입력해주세요.").max(200),
  subjectId: z.string().uuid().nullable().optional(),
  priority: z.coerce.number().int().min(1).max(3),
  dueDate: z.string().nullable().optional(),
});

export type TodoInput = z.infer<typeof todoSchema>;
