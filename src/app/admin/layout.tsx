import { redirect } from "next/navigation";
import { isCurrentUserAdmin } from "@/lib/auth/require-admin";
import { ROUTES } from "@/constants/routes";
import { AdminSidebar } from "@/features/admin/components/admin-sidebar";
import { AdminLogoutButton } from "@/features/admin/components/admin-logout-button";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const isAdmin = await isCurrentUserAdmin();
  if (!isAdmin) redirect(ROUTES.admin.login);

  return (
    <div className="admin-shell flex">
      <AdminSidebar />
      <div className="flex flex-1 flex-col">
        <header className="m-3 ml-3 flex h-14 items-center justify-between px-2">
          <p className="text-xs admin-text-muted">StudyHub Admin Console</p>
          <AdminLogoutButton />
        </header>
        <main className="flex-1 px-3 pb-8">{children}</main>
      </div>
    </div>
  );
}
