"use client";

import { LogOut } from "lucide-react";
import { signOutAction } from "@/features/auth/actions/auth.actions";

export function AdminLogoutButton() {
  return (
    <form action={signOutAction}>
      <button
        type="submit"
        className="flex items-center gap-1.5 rounded-lg border admin-border px-3 py-1.5 text-xs admin-text-muted hover:bg-white/5"
      >
        <LogOut className="h-3.5 w-3.5" /> 로그아웃
      </button>
    </form>
  );
}
