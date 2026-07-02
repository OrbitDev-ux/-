import type { Metadata } from "next";
import { AlertTriangle } from "lucide-react";

export const metadata: Metadata = { title: "서비스 장애" };

export default function EmergencyPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#0a0a0b] px-6 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-950/60 border border-red-800/40">
        <AlertTriangle className="h-6 w-6 text-red-400" />
      </div>
      <h1 className="text-xl font-semibold text-white">서비스 장애</h1>
      <p className="max-w-sm text-sm text-zinc-400">
        현재 서비스에 문제가 발생하여 복구 작업을 진행 중입니다.
        <br />
        빠른 시일 내에 정상화하겠습니다.
      </p>
    </main>
  );
}
