import type { LucideIcon } from "lucide-react";

interface AdminStatCardProps {
  icon: LucideIcon;
  label: string;
  value: string | number;
  hint?: string;
}

export function AdminStatCard({ icon: Icon, label, value, hint }: AdminStatCardProps) {
  return (
    <div className="admin-glass flex flex-col gap-3 p-5">
      <div className="flex items-center justify-between">
        <span className="text-xs admin-text-muted">{label}</span>
        <Icon className="h-4 w-4 admin-text-muted" />
      </div>
      <p className="text-2xl font-semibold tracking-tight">{value}</p>
      {hint && <p className="text-xs admin-text-muted">{hint}</p>}
    </div>
  );
}
