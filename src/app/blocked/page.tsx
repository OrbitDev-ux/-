import type { Metadata } from "next";
import { ShieldX } from "lucide-react";

export const metadata: Metadata = { title: "접근 제한" };

interface BlockedPageProps {
  searchParams: Promise<{ reason?: string }>;
}

const REASON_MAP: Record<string, string> = {
  whitelist: "현재 베타 테스트 기간입니다. 초대된 계정만 이용할 수 있습니다.",
  region: "현재 서비스를 이용하실 수 없는 지역입니다.",
};

export default async function BlockedPage({ searchParams }: BlockedPageProps) {
  const { reason } = await searchParams;
  const message = (reason && REASON_MAP[reason]) ?? "이 페이지에 접근할 수 없습니다.";

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-secondary">
        <ShieldX className="h-6 w-6 text-muted-foreground" />
      </div>
      <h1 className="text-xl font-semibold">접근 제한</h1>
      <p className="max-w-sm text-sm text-muted-foreground">{message}</p>
    </main>
  );
}
