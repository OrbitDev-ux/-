"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin, logAdminAction } from "@/lib/auth/require-admin";
import type { RegionAccessMode } from "@/types/database.types";

export interface SystemActionState {
  error?: string;
  fieldErrors?: Record<string, string[]>;
  success?: boolean;
}

// ─────────────────────────────────────────────────────────────────────────────
// 내부 헬퍼
// ─────────────────────────────────────────────────────────────────────────────
function systemRevalidate() {
  revalidatePath("/admin", "layout");
  revalidatePath("/admin/system", "layout");
}

async function getSystemSettings(adminClient: ReturnType<typeof import("@/lib/supabase/admin").createAdminClient>) {
  const { data } = await adminClient
    .from("system_settings")
    .select("*")
    .eq("id", true)
    .single();
  return data;
}

// ─────────────────────────────────────────────────────────────────────────────
// 1. Maintenance Mode
// ─────────────────────────────────────────────────────────────────────────────
const maintenanceSchema = z.object({
  enabled: z.boolean(),
  title: z.string().trim().min(1, "제목을 입력해주세요.").max(100),
  message: z.string().trim().min(1, "메시지를 입력해주세요.").max(1000),
  estimatedFinish: z.string().nullable().optional(),
  buttonText: z.string().max(50).nullable().optional(),
  buttonUrl: z.string().url("올바른 URL 형식이 아닙니다.").nullable().optional().or(z.literal("")),
});

export async function updateMaintenanceAction(
  _prev: SystemActionState,
  formData: FormData,
): Promise<SystemActionState> {
  const parsed = maintenanceSchema.safeParse({
    enabled: formData.get("enabled") === "on",
    title: formData.get("title"),
    message: formData.get("message"),
    estimatedFinish: formData.get("estimatedFinish") || null,
    buttonText: formData.get("buttonText") || null,
    buttonUrl: formData.get("buttonUrl") || null,
  });
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors };

  let auth;
  try { auth = await requireAdmin(); } catch { return { error: "관리자 권한이 없습니다." }; }
  const { user, adminClient } = auth;

  const prev = await getSystemSettings(adminClient);

  const { error } = await adminClient
    .from("system_settings")
    .update({
      maintenance_enabled: parsed.data.enabled,
      maintenance_title: parsed.data.title,
      maintenance_message: parsed.data.message,
      maintenance_estimated_finish: parsed.data.estimatedFinish ?? null,
      maintenance_button_text: parsed.data.buttonText ?? null,
      maintenance_button_url: parsed.data.buttonUrl ?? null,
      updated_by: user.id,
    })
    .eq("id", true);

  if (error) return { error: "설정 저장에 실패했습니다." };

  await logAdminAction(adminClient, user.id, {
    action: parsed.data.enabled ? "maintenance.enable" : "maintenance.disable",
    target: "system_settings",
    previousValue: { maintenance_enabled: prev?.maintenance_enabled },
    newValue: { maintenance_enabled: parsed.data.enabled },
  });

  systemRevalidate();
  return { success: true };
}

// ─────────────────────────────────────────────────────────────────────────────
// 2. Emergency Shutdown
// ─────────────────────────────────────────────────────────────────────────────
export async function toggleEmergencyShutdownAction(
  enable: boolean,
): Promise<SystemActionState> {
  let auth;
  try { auth = await requireAdmin(); } catch { return { error: "관리자 권한이 없습니다." }; }
  const { user, adminClient } = auth;

  const prev = await getSystemSettings(adminClient);

  const { error } = await adminClient
    .from("system_settings")
    .update({ emergency_shutdown_enabled: enable, updated_by: user.id })
    .eq("id", true);

  if (error) return { error: "설정 저장에 실패했습니다." };

  await logAdminAction(adminClient, user.id, {
    action: enable ? "emergency_shutdown.enable" : "emergency_shutdown.disable",
    target: "system_settings",
    previousValue: { emergency_shutdown_enabled: prev?.emergency_shutdown_enabled },
    newValue: { emergency_shutdown_enabled: enable },
  });

  systemRevalidate();
  return { success: true };
}

// ─────────────────────────────────────────────────────────────────────────────
// 3. Whitelist Mode
// ─────────────────────────────────────────────────────────────────────────────
export async function toggleWhitelistModeAction(
  enabled: boolean,
): Promise<SystemActionState> {
  let auth;
  try { auth = await requireAdmin(); } catch { return { error: "관리자 권한이 없습니다." }; }
  const { user, adminClient } = auth;

  const { error } = await adminClient
    .from("system_settings")
    .update({ whitelist_enabled: enabled, updated_by: user.id })
    .eq("id", true);

  if (error) return { error: "설정 저장에 실패했습니다." };

  await logAdminAction(adminClient, user.id, {
    action: enabled ? "whitelist.enable" : "whitelist.disable",
    target: "system_settings",
  });

  systemRevalidate();
  return { success: true };
}

export async function addWhitelistEntryAction(
  _prev: SystemActionState,
  formData: FormData,
): Promise<SystemActionState> {
  const email = z.string().email("올바른 이메일이 아닙니다.").safeParse(formData.get("email"));
  if (!email.success) return { fieldErrors: { email: email.error.errors.map((e) => e.message) } };
  const note = (formData.get("note") as string | null) ?? null;

  let auth;
  try { auth = await requireAdmin(); } catch { return { error: "관리자 권한이 없습니다." }; }
  const { user, adminClient } = auth;

  const { error } = await adminClient
    .from("whitelist_entries")
    .insert({ email: email.data, note, added_by: user.id });

  if (error) {
    if (error.code === "23505") return { error: "이미 등록된 이메일입니다." };
    return { error: "추가에 실패했습니다." };
  }

  await logAdminAction(adminClient, user.id, {
    action: "whitelist.add",
    target: email.data,
    newValue: { email: email.data },
  });

  revalidatePath("/admin/system/whitelist");
  return { success: true };
}

export async function removeWhitelistEntryAction(id: string): Promise<void> {
  const { user, adminClient } = await requireAdmin();
  const { data: entry } = await adminClient
    .from("whitelist_entries")
    .select("email")
    .eq("id", id)
    .single();

  await adminClient.from("whitelist_entries").delete().eq("id", id);

  await logAdminAction(adminClient, user.id, {
    action: "whitelist.remove",
    target: entry?.email ?? id,
    previousValue: { email: entry?.email },
  });

  revalidatePath("/admin/system/whitelist");
}

// ─────────────────────────────────────────────────────────────────────────────
// 4. Region Access
// ─────────────────────────────────────────────────────────────────────────────
const regionSchema = z.object({
  mode: z.enum(["disabled", "allowlist", "blocklist"]),
  regionList: z.string(),
});

export async function updateRegionAccessAction(
  _prev: SystemActionState,
  formData: FormData,
): Promise<SystemActionState> {
  const parsed = regionSchema.safeParse({
    mode: formData.get("mode"),
    regionList: formData.get("regionList"),
  });
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors };

  const list = parsed.data.regionList
    .split(/[\s,]+/)
    .map((c) => c.trim().toUpperCase())
    .filter((c) => /^[A-Z]{2}$/.test(c));

  let auth;
  try { auth = await requireAdmin(); } catch { return { error: "관리자 권한이 없습니다." }; }
  const { user, adminClient } = auth;

  const prev = await getSystemSettings(adminClient);

  const { error } = await adminClient
    .from("system_settings")
    .update({
      region_access_mode: parsed.data.mode as RegionAccessMode,
      region_list: list,
      updated_by: user.id,
    })
    .eq("id", true);

  if (error) return { error: "설정 저장에 실패했습니다." };

  await logAdminAction(adminClient, user.id, {
    action: "region_access.update",
    target: "system_settings",
    previousValue: { mode: prev?.region_access_mode, list: prev?.region_list },
    newValue: { mode: parsed.data.mode, list },
  });

  systemRevalidate();
  return { success: true };
}

// ─────────────────────────────────────────────────────────────────────────────
// 5. Feature Flags
// ─────────────────────────────────────────────────────────────────────────────
export async function toggleFeatureFlagAction(
  key: string,
  enabled: boolean,
): Promise<SystemActionState> {
  let auth;
  try { auth = await requireAdmin(); } catch { return { error: "관리자 권한이 없습니다." }; }
  const { user, adminClient } = auth;

  const { data: prev } = await adminClient
    .from("feature_flags")
    .select("enabled")
    .eq("key", key)
    .single();

  const { error } = await adminClient
    .from("feature_flags")
    .update({ enabled, updated_by: user.id })
    .eq("key", key);

  if (error) return { error: "설정 저장에 실패했습니다." };

  await logAdminAction(adminClient, user.id, {
    action: enabled ? "feature_flag.enable" : "feature_flag.disable",
    target: key,
    previousValue: { enabled: prev?.enabled },
    newValue: { enabled },
  });

  revalidatePath("/admin/system/feature-flags");
  return { success: true };
}

// ─────────────────────────────────────────────────────────────────────────────
// 6. Kill Switches
// ─────────────────────────────────────────────────────────────────────────────
export async function toggleKillSwitchAction(
  key: string,
  killed: boolean,
): Promise<SystemActionState> {
  let auth;
  try { auth = await requireAdmin(); } catch { return { error: "관리자 권한이 없습니다." }; }
  const { user, adminClient } = auth;

  const { data: prev } = await adminClient
    .from("kill_switches")
    .select("killed")
    .eq("key", key)
    .single();

  const { error } = await adminClient
    .from("kill_switches")
    .update({ killed, updated_by: user.id })
    .eq("key", key);

  if (error) return { error: "설정 저장에 실패했습니다." };

  await logAdminAction(adminClient, user.id, {
    action: killed ? "kill_switch.kill" : "kill_switch.restore",
    target: key,
    previousValue: { killed: prev?.killed },
    newValue: { killed },
  });

  revalidatePath("/admin/system/kill-switches");
  return { success: true };
}
