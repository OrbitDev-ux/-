"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Settings, ShieldCheck, ChevronRight, Wrench, Zap, Users,
  Globe, Flag, X, Megaphone, CalendarClock, FileText, Activity,
} from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/lib/utils";

interface NavLeaf {
  href: string;
  label: string;
  icon: React.ElementType;
  children?: never;
}
interface NavGroup {
  href: string;
  label: string;
  icon: React.ElementType;
  children: NavLeaf[];
}
type NavItem = NavLeaf | NavGroup;

const NAV: NavItem[] = [
  { href: ROUTES.admin.root, label: "Status Dashboard", icon: Activity },
  {
    href: "/admin/system",
    label: "System",
    icon: Settings,
    children: [
      { href: "/admin/system/maintenance", label: "Maintenance Mode", icon: Wrench },
      { href: "/admin/system/emergency", label: "Emergency Shutdown", icon: Zap },
      { href: "/admin/system/whitelist", label: "Whitelist", icon: Users },
      { href: "/admin/system/region", label: "Region Access", icon: Globe },
      { href: "/admin/system/feature-flags", label: "Feature Flags", icon: Flag },
      { href: "/admin/system/kill-switches", label: "Kill Switches", icon: X },
      { href: "/admin/system/broadcasts", label: "Broadcasts", icon: Megaphone },
      { href: "/admin/system/schedule", label: "Scheduled Maintenance", icon: CalendarClock },
    ],
  },
  { href: ROUTES.admin.security, label: "Audit Log", icon: FileText },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const isSystemActive = pathname.startsWith("/admin/system");

  return (
    <aside className="admin-glass-strong flex w-56 shrink-0 flex-col gap-0.5 m-3 mr-0 px-3 py-5">
      <div className="mb-5 flex items-center gap-2 px-3">
        <ShieldCheck className="h-4 w-4 admin-accent" />
        <span className="text-xs font-semibold tracking-widest uppercase">Admin</span>
      </div>

      {NAV.map((item) => {
        const Icon = item.icon;
        const isExact = pathname === item.href;
        const isGroup = !!item.children;
        const isGroupActive = isGroup && pathname.startsWith(item.href);

        return (
          <div key={item.href}>
            <Link
              href={item.href}
              className={cn(
                "flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs transition-colors",
                (isExact || isGroupActive)
                  ? "admin-glass font-medium"
                  : "admin-text-muted hover:bg-white/5",
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {item.label}
              {isGroup && (
                <ChevronRight
                  className={cn("ml-auto h-3 w-3 transition-transform", isSystemActive && "rotate-90")}
                />
              )}
            </Link>

            {isGroup && isSystemActive && item.children && (
              <div className="ml-3 mt-0.5 flex flex-col gap-0.5 border-l admin-border pl-3">
                {item.children.map((child) => {
                  const CIcon = child.icon;
                  return (
                    <Link
                      key={child.href}
                      href={child.href}
                      className={cn(
                        "flex items-center gap-2 rounded-md px-2 py-1.5 text-xs transition-colors",
                        pathname === child.href
                          ? "admin-glass-strong font-medium"
                          : "admin-text-muted hover:bg-white/5",
                      )}
                    >
                      <CIcon className="h-3 w-3" />
                      {child.label}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}

      <div className="mt-auto border-t admin-border pt-3">
        <Link
          href={ROUTES.dashboard}
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs admin-text-muted hover:bg-white/5"
        >
          ← 학생 화면
        </Link>
      </div>
    </aside>
  );
}
