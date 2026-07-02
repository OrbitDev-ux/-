import { z } from "zod";

export const profileSchema = z.object({
  displayName: z.string().trim().min(1, "이름을 입력해주세요.").max(50),
});

export type ProfileInput = z.infer<typeof profileSchema>;
