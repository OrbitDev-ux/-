import { z } from "zod";

export const calendarEventSchema = z
  .object({
    title: z.string().trim().min(1, "일정 제목을 입력해주세요.").max(200),
    startAt: z.string().min(1, "시작 시간을 선택해주세요."),
    endAt: z.string().min(1, "종료 시간을 선택해주세요."),
    allDay: z.boolean().default(false),
  })
  .refine((data) => new Date(data.endAt) >= new Date(data.startAt), {
    message: "종료 시간은 시작 시간보다 늦어야 합니다.",
    path: ["endAt"],
  });

export type CalendarEventInput = z.infer<typeof calendarEventSchema>;
