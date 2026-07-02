import type { Metadata } from "next";
import { LoginForm } from "@/features/auth/components/login-form";

export const metadata: Metadata = { title: "로그인" };

export default function LoginPage() {
  return (
    <div>
      <h1 className="mb-1 text-xl font-semibold">다시 만나서 반가워요</h1>
      <p className="mb-6 text-sm text-muted-foreground">계정에 로그인하고 학습을 이어가세요.</p>
      <LoginForm />
    </div>
  );
}
