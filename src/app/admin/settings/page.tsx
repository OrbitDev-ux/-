import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = { title: "사이트 설정" };

/** /admin/settings 는 /admin/system 으로 통합됨 */
export default function AdminSettingsPage() {
  redirect("/admin/system/maintenance");
}
