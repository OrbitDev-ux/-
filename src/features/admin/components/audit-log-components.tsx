"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { Search, Download } from "lucide-react";
import { AdminInput, AdminButton } from "@/features/admin/components/ui";
import type { Tables } from "@/types/database.types";

interface AuditLogFiltersProps {
  total: number;
}

export function AuditLogFilters({ total }: AuditLogFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete("page"); // 필터 변경 시 첫 페이지로
    router.push(`${pathname}?${next.toString()}`);
  };

  return (
    <div className="admin-glass flex flex-wrap items-end gap-3 p-4">
      <div className="flex items-center gap-1 text-xs admin-text-muted">
        총 <span className="font-semibold text-white">{total}</span>건
      </div>
      <div className="flex-1 min-w-32">
        <AdminInput
          placeholder="Action 검색 (예: maintenance)"
          defaultValue={params.get("action") ?? ""}
          onChange={(e) => updateParam("action", e.target.value)}
        />
      </div>
      <div className="flex-1 min-w-32">
        <AdminInput
          placeholder="Target 검색"
          defaultValue={params.get("target") ?? ""}
          onChange={(e) => updateParam("target", e.target.value)}
        />
      </div>
      <AdminInput
        type="date"
        defaultValue={params.get("from") ?? ""}
        onChange={(e) => updateParam("from", e.target.value)}
      />
      <AdminInput
        type="date"
        defaultValue={params.get("to") ?? ""}
        onChange={(e) => updateParam("to", e.target.value)}
      />
    </div>
  );
}

interface AuditLogTableProps {
  logs: Tables<"admin_audit_logs">[];
}

export function AuditLogTable({ logs }: AuditLogTableProps) {
  if (logs.length === 0) {
    return (
      <div className="admin-glass flex items-center justify-center py-12">
        <p className="text-sm admin-text-muted">조건에 맞는 로그가 없습니다.</p>
      </div>
    );
  }

  return (
    <div className="admin-glass overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b admin-border text-xs admin-text-muted">
            <th className="px-4 py-3 text-left font-medium">시각</th>
            <th className="px-4 py-3 text-left font-medium">Action</th>
            <th className="px-4 py-3 text-left font-medium">Target</th>
            <th className="px-4 py-3 text-left font-medium hidden md:table-cell">IP</th>
            <th className="px-4 py-3 text-center font-medium w-16">결과</th>
          </tr>
        </thead>
        <tbody className="divide-y admin-border">
          {logs.map((log) => (
            <tr key={log.id} className="hover:bg-white/3 transition-colors">
              <td className="px-4 py-3 text-xs admin-text-muted whitespace-nowrap">
                {new Date(log.created_at).toLocaleString("ko-KR")}
              </td>
              <td className="px-4 py-3 font-mono text-xs">{log.action}</td>
              <td className="px-4 py-3 text-xs admin-text-muted truncate max-w-[160px]">
                {log.target ?? "—"}
              </td>
              <td className="px-4 py-3 text-xs admin-text-muted hidden md:table-cell">
                {log.ip_address ?? "—"}
              </td>
              <td className="px-4 py-3 text-center">
                <span className={`text-xs font-medium ${log.success ? "admin-success" : "admin-danger"}`}>
                  {log.success ? "✓" : "✗"}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

interface AuditLogPaginationProps {
  page: number;
  pageSize: number;
  total: number;
}

export function AuditLogPagination({ page, pageSize, total }: AuditLogPaginationProps) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const totalPages = Math.ceil(total / pageSize);

  const goToPage = (p: number) => {
    const next = new URLSearchParams(params.toString());
    next.set("page", String(p));
    router.push(`${pathname}?${next.toString()}`);
  };

  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-between">
      <p className="text-xs admin-text-muted">
        {page * pageSize + 1}–{Math.min((page + 1) * pageSize, total)} / {total}
      </p>
      <div className="flex gap-2">
        <AdminButton
          size="sm"
          variant="ghost"
          disabled={page === 0}
          onClick={() => goToPage(page - 1)}
        >
          이전
        </AdminButton>
        <AdminButton
          size="sm"
          variant="ghost"
          disabled={page >= totalPages - 1}
          onClick={() => goToPage(page + 1)}
        >
          다음
        </AdminButton>
      </div>
    </div>
  );
}
