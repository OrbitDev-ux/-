import type { Metadata } from "next";
import { Suspense } from "react";
import { ShieldAlert } from "lucide-react";
import { getAuditLogsAction } from "@/features/admin/actions/broadcasts.actions";
import {
  AuditLogFilters,
  AuditLogTable,
  AuditLogPagination,
} from "@/features/admin/components/audit-log-components";

export const metadata: Metadata = { title: "Audit Log" };

interface SecurityPageProps {
  searchParams: Promise<{
    action?: string;
    target?: string;
    from?: string;
    to?: string;
    page?: string;
  }>;
}

export default async function SecurityPage({ searchParams }: SecurityPageProps) {
  const sp = await searchParams;
  const page = sp.page ? Number(sp.page) : 0;

  const { logs, total, pageSize } = await getAuditLogsAction({
    action: sp.action,
    target: sp.target,
    fromDate: sp.from,
    toDate: sp.to,
    page,
  });

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-2">
        <ShieldAlert className="h-5 w-5 admin-accent" />
        <div>
          <h1 className="text-lg font-semibold">Audit Log</h1>
          <p className="text-xs admin-text-muted">모든 관리자 작업이 기록됩니다.</p>
        </div>
      </div>

      <Suspense>
        <AuditLogFilters total={total} />
        <AuditLogTable logs={logs} />
        <AuditLogPagination page={page} pageSize={pageSize} total={total} />
      </Suspense>
    </div>
  );
}
