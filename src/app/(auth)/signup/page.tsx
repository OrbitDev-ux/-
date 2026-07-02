import type { Metadata } from "next";
import { SignupForm } from "@/features/auth/components/signup-form";

export const metadata: Metadata = { title: "회원가입" };

export default function SignupPage() {
  return (
    <div>
      <h1 className="mb-1 text-xl font-semibold">StudyHub 시작하기</h1>
      <p className="mb-6 text-sm text-muted-foreground">무료로 가입하고 학습 관리를 시작해보세요.</p>
      <SignupForm />
    </div>
  );
}
