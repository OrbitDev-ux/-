"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { calendarEventSchema } from "@/lib/validations/calendar-event";
import { ROUTES } from "@/constants/routes";

export interface CalendarEventActionState {
  error?: string;
  fieldErrors?: Record<string, string[]>;
  success?: boolean;
}

async function getAuthenticatedUserId() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("UNAUTHENTICATED");
  return { supabase, userId: user.id };
}

function parseEventForm(formData: FormData) {
  return calendarEventSchema.safeParse({
    title: formData.get("title"),
    startAt: formData.get("startAt"),
    endAt: formData.get("endAt"),
    allDay: formData.get("allDay") === "on",
  });
}

export async function createCalendarEventAction(
  _prevState: CalendarEventActionState,
  formData: FormData,
): Promise<CalendarEventActionState> {
  const parsed = parseEventForm(formData);
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors };

  const { supabase, userId } = await getAuthenticatedUserId();
  const { error } = await supabase.from("calendar_events").insert({
    owner_id: userId,
    title: parsed.data.title,
    start_at: new Date(parsed.data.startAt).toISOString(),
    end_at: new Date(parsed.data.endAt).toISOString(),
    all_day: parsed.data.allDay,
  });

  if (error) return { error: "일정을 추가하지 못했습니다." };

  revalidatePath(ROUTES.calendar);
  revalidatePath(ROUTES.dashboard);
  return { success: true };
}

export async function updateCalendarEventAction(
  eventId: string,
  _prevState: CalendarEventActionState,
  formData: FormData,
): Promise<CalendarEventActionState> {
  const parsed = parseEventForm(formData);
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors };

  const { supabase, userId } = await getAuthenticatedUserId();
  const { error } = await supabase
    .from("calendar_events")
    .update({
      title: parsed.data.title,
      start_at: new Date(parsed.data.startAt).toISOString(),
      end_at: new Date(parsed.data.endAt).toISOString(),
      all_day: parsed.data.allDay,
    })
    .eq("id", eventId)
    .eq("owner_id", userId);

  if (error) return { error: "일정을 수정하지 못했습니다." };

  revalidatePath(ROUTES.calendar);
  revalidatePath(ROUTES.dashboard);
  return { success: true };
}

export async function deleteCalendarEventAction(eventId: string) {
  const { supabase, userId } = await getAuthenticatedUserId();
  const { error } = await supabase
    .from("calendar_events")
    .delete()
    .eq("id", eventId)
    .eq("owner_id", userId);

  if (error) throw new Error("일정을 삭제하지 못했습니다.");

  revalidatePath(ROUTES.calendar);
  revalidatePath(ROUTES.dashboard);
}
