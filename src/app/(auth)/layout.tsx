import Link from "next/link";
import { GraduationCap } from "lucide-react";
import { ROUTES } from "@/constants/routes";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6">
      <div className="w-full max-w-sm">
        <Link href={ROUTES.home} className="mb-8 flex items-center justify-center gap-2 text-foreground">
          <GraduationCap className="h-6 w-6 text-primary" />
          <span className="text-lg font-semibold">StudyHub</span>
        </Link>
        <div className="rounded-xl border border-border bg-card p-8 shadow-sm">{children}</div>
      </div>
    </main>
  );
}
