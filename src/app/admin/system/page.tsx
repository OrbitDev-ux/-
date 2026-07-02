import { redirect } from "next/navigation";

// /admin/system 자체는 첫 번째 서브메뉴인 Maintenance로 리다이렉트
export default function SystemIndexPage() {
  redirect("/admin/system/maintenance");
}
