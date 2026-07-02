import Link from "next/link";
import { Wrench, Zap, Users, Globe } from "lucide-react";
import { AdminBadge, StatusDot } from "@/features/admin/components/ui";

interface Props {
  maintenanceOn: boolean;
  emergencyOn: boolean;
  whitelistOn: boolean;
  regionMode: string;
}

export function StatusOverviewPanel({ maintenanceOn, emergencyOn, whitelistOn, regionMode }: Props) {
  const rows = [
    {
      label: "Maintenance",
      icon: Wrench,
      active: maintenanceOn,
      href: "/admin/system/maintenance",
    },
    {
      label: "Emergency Shutdown",
      icon: Zap,
      active: emergencyOn,
      href: "/admin/system/emergency",
    },
    {
      label: "Whitelist",
      icon: Users,
      active: whitelistOn,
      href: "/admin/system/whitelist",
    },
    {
      label: "Region Access",
      icon: Globe,
      active: regionMode !== "disabled",
      href: "/admin/system/region",
    },
  ];

  return (
    <div className="admin-glass flex flex-col gap-3 p-5">
      <h2 className="text-sm font-medium">System Mode</h2>
      {rows.map((row) => {
        const Icon = row.icon;
        return (
          <Link
            key={row.href}
            href={row.href}
            className="flex items-center justify-between rounded-lg px-3 py-2.5 hover:bg-white/5"
          >
            <div className="flex items-center gap-2.5">
              <Icon className="h-3.5 w-3.5 admin-text-muted" />
              <span className="text-sm">{row.label}</span>
            </div>
            <div className="flex items-center gap-2">
              <StatusDot status={row.active ? "active" : "inactive"} />
              <AdminBadge variant={row.active ? "warning" : "default"}>
                {row.active ? "ON" : "OFF"}
              </AdminBadge>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
