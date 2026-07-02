import type { Metadata } from "next";
import { FileText } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";

export const metadata: Metadata = { title: "노트" };

export default function NotesIndexPage() {
  return (
    <EmptyState
      icon={FileText}
      title="왼쪽에서 노트를 선택하세요"
      description="또는 '새 노트' 버튼으로 새로운 노트를 시작해보세요."
    />
  );
}
