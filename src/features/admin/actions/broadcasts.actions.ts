"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin, logAdminAction } from "@/lib/auth/require-admin";
import type { BroadcastColor, BroadcastDisplayType } from "@/types/database.types";

export interface BroadcastActionState {
  error?: string;
  fieldErrors?: Record<string, string[]>;
  success?: boolean;
}

// ─────────────────────────────────────────────────────────────────────────────
// 7. Broadcasts
// ─────────────────────────────────────────────────────────────────────────────
const broadcastSchema = z.object({
  title: z.string().trim().min(1, "제목을 입력해주세요.").max(100),
  content: z.string().trim().min(1, "내용을 입력해주세요.").max(2000),
  color: z.enum(["blue", "green", "amber", "red", "gray"]),
  priority: z.coerce.number().int().min(0).max(100),
  displayType: z.enum(["banner", "popup"]),
  startAt: z.string().min(1, "시작 시간을 선택해주세요."),
  endAt: z.string().nullable().optional(),
  isPinned: z.boolean(),
  dismissible: z.boolean(),
});

export async function createBroadcastAction(
  _prev: BroadcastActionState,
  formData: FormData,
): Promise<BroadcastActionState> {
  const parsed = broadcastSchema.safeParse({
    title: formData.get("title"),
    content: formData.get("content"),
    color: formData.get("color"),
    priority: formData.get("priority") ?? "0",
    displayType: formData.get("displayType"),
    startAt: formData.get("startAt"),
    endAt: formData.get("endAt") || null,
    isPinned: formData.get("isPinned") === "on",
    dismissible: formData.get("dismissible") !== "off",
  });
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors };

  let auth;
  try { auth = await requireAdmin(); } catch { return { error: "관리자 권한이 없습니다." }; }
  const { user, adminClient } = auth;

  const { error } = await adminClient.from("broadcasts").insert({
    title: parsed.data.title,
    content: parsed.data.content,
    color: parsed.data.color as BroadcastColor,
    priority: parsed.data.priority,
    display_type: parsed.data.displayType as BroadcastDisplayType,
    start_at: new Date(parsed.data.startAt).toISOString(),
    end_at: parsed.data.endAt ? new Date(parsed.data.endAt).toISOString() : null,
    is_pinned: parsed.data.isPinned,
    dismissible: parsed.data.dismissible,
    created_by: user.id,
  });

  if (error) return { error: "공지를 작성하지 못했습니다." };

  await logAdminAction(adminClient, user.id, {
    action: "broadcast.create",
    target: "broadcasts",
    newValue: { title: parsed.data.title },
  });

  revalidatePath("/admin/system/broadcasts");
  revalidatePath("/dashboard", "layout");
  return { success: true };
}

export async function deleteBroadcastAction(id: string): Promise<void> {
  const { user, adminClient } = await requireAdmin();
  const { data: b } = await adminClient.from("broadcasts").select("title").eq("id", id).single();
  await adminClient.from("broadcasts").delete().eq("id", id);
  await logAdminAction(adminClient, user.id, {
    action: "broadcast.delete",
    target: id,
    previousValue: { title: b?.title },
  });
  revalidatePath("/admin/system/broadcasts");
  revalidatePath("/dashboard", "layout");
}

// ─────────────────────────────────────────────────────────────────────────────
// 8. Scheduled Maintenance
// ─────────────────────────────────────────────────────────────────────────────
const scheduleSchema = z
  .object({
    title: z.string().trim().min(1, "제목을 입력해주세요.").max(100),
    message: z.string().trim().min(1, "메시지를 입력해주세요.").max(1000),
    startAt: z.string().min(1, "시작 시간을 입력해주세요."),
    endAt: z.string().min(1, "종료 시간을 입력해주세요."),
    announceAt: z.string().nullable().optional(),
  })
  .refine((d) => new Date(d.endAt) > new Date(d.startAt), {
    message: "종료 시간은 시작 시간보다 늦어야 합니다.",
    path: ["endAt"],
  });

export async function createMaintenanceScheduleAction(
  _prev: BroadcastActionState,
  formData: FormData,
): Promise<BroadcastActionState> {
  const parsed = scheduleSchema.safeParse({
    title: formData.get("title"),
    message: formData.get("message"),
    startAt: formData.get("startAt"),
    endAt: formData.get("endAt"),
    announceAt: formData.get("announceAt") || null,
  });
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors };

  let auth;
  try { auth = await requireAdmin(); } catch { return { error: "관리자 권한이 없습니다." }; }
  const { user, adminClient } = auth;

  const { error } = await adminClient.from("maintenance_schedules").insert({
    title: parsed.data.title,
    message: parsed.data.message,
    start_at: new Date(parsed.data.startAt).toISOString(),
    end_at: new Date(parsed.data.endAt).toISOString(),
    announce_at: parsed.data.announceAt ? new Date(parsed.data.announceAt).toISOString() : null,
    status: "pending",
    created_by: user.id,
  });

  if (error) return { error: "예약 등록에 실패했습니다." };

  await logAdminAction(adminClient, user.id, {
    action: "maintenance_schedule.create",
    newValue: { title: parsed.data.title, start_at: parsed.data.startAt, end_at: parsed.data.endAt },
  });

  revalidatePath("/admin/system/schedule");
  return { success: true };
}

export async function cancelMaintenanceScheduleAction(id: string): Promise<void> {
  const { user, adminClient } = await requireAdmin();
  await adminClient.from("maintenance_schedules").update({ status: "cancelled" }).eq("id", id);
  await logAdminAction(adminClient, user.id, { action: "maintenance_schedule.cancel", target: id });
  revalidatePath("/admin/system/schedule");
}

// ─────────────────────────────────────────────────────────────────────────────
// 9. Audit Log export 조회
// ─────────────────────────────────────────────────────────────────────────────
export interface AuditLogFilter {
  action?: string;
  target?: string;
  adminId?: string;
  fromDate?: string;
  toDate?: string;
  page?: number;
}

export async function getAuditLogsAction(filter: AuditLogFilter = {}) {
  const { adminClient } = await requireAdmin();
  const PAGE_SIZE = 50;
  const page = filter.page ?? 0;

  let query = adminClient
    .from("admin_audit_logs")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(page * PAGE_SIZE, (page + 1) * PAGE_SIZE - 1);

  if (filter.action) query = query.ilike("action", `%${filter.action}%`);
  if (filter.target) query = query.ilike("target", `%${filter.target}%`);
  if (filter.adminId) query = query.eq("admin_id", filter.adminId);
  if (filter.fromDate) query = query.gte("created_at", filter.fromDate);
  if (filter.toDate) query = query.lte("created_at", filter.toDate);

  const { data, count } = await query;
  return { logs: data ?? [], total: count ?? 0, pageSize: PAGE_SIZE };
}
