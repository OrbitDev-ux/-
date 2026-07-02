"use client";

import { useActionState } from "react";
import { ShieldCheck } from "lucide-react";
import { adminSignInAction, type AdminAuthState } from "@/features/admin/actions/admin-auth.actions";

const initialState: AdminAuthState = {};

export function AdminLoginForm() {
  const [state, formAction, isPending] = useActionState(adminSignInAction, initialState);

  return (
    <div className="admin-shell flex min-h-screen items-center justify-center px-6">
      <div className="admin-glass-strong w-full max-w-sm p-8">
        <div className="mb-6 flex flex-col items-center gap-2 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-full border admin-border">
            <ShieldCheck className="h-5 w-5 admin-accent" />
          </div>
          <h1 className="text-lg font-semibold">StudyHub 관리자</h1>
          <p className="text-sm admin-text-muted">관리자 계정으로만 접근할 수 있습니다.</p>
        </div>

        <form action={formAction} className="flex flex-col gap-3">
          <input
            name="email"
            type="email"
            placeholder="admin@studyhub.app"
            required
            autoComplete="username"
            className="admin-border rounded-lg border bg-transparent px-3 py-2.5 text-sm placeholder:admin-text-muted focus:outline-none focus:ring-1 focus:ring-[hsl(var(--admin-accent))]"
          />
          <input
            name="password"
            type="password"
            placeholder="비밀번호"
            required
            autoComplete="current-password"
            className="admin-border rounded-lg border bg-transparent px-3 py-2.5 text-sm placeholder:admin-text-muted focus:outline-none focus:ring-1 focus:ring-[hsl(var(--admin-accent))]"
          />

          {state.error && <p className="text-sm admin-danger">{state.error}</p>}

          <button
            type="submit"
            disabled={isPending}
            className="mt-2 rounded-lg bg-[hsl(var(--admin-accent))] py-2.5 text-sm font-medium text-[hsl(222_18%_9%)] transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {isPending ? "확인 중..." : "관리자 로그인"}
          </button>
        </form>
      </div>
    </div>
  );
}
