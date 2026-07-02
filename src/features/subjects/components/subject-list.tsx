"use client";

import { BookOpen } from "lucide-react";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/shared/empty-state";
import { ConfirmDeleteButton } from "@/components/shared/confirm-delete-button";
import { SubjectFormDialog } from "@/features/subjects/components/subject-form-dialog";
import { deleteSubjectAction } from "@/features/subjects/actions/subjects.actions";
import type { Tables } from "@/types/database.types";

interface SubjectListProps {
  subjects: Tables<"subjects">[];
}

export function SubjectList({ subjects }: SubjectListProps) {
  if (subjects.length === 0) {
    return (
      <EmptyState
        icon={BookOpen}
        title="아직 등록된 과목이 없어요"
        description="과목을 추가하면 할 일·시험·노트를 과목별로 정리할 수 있어요."
      />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {subjects.map((subject) => (
        <Card key={subject.id} className="flex items-center justify-between p-4">
          <div className="flex items-center gap-3">
            <span className="h-3 w-3 rounded-full" style={{ backgroundColor: subject.color }} />
            <span className="font-medium">{subject.name}</span>
          </div>
          <div className="flex items-center">
            <SubjectFormDialog subject={subject} />
            <ConfirmDeleteButton
              itemLabel={`'${subject.name}' 과목`}
              onDelete={() => deleteSubjectAction(subject.id)}
            />
          </div>
        </Card>
      ))}
    </div>
  );
}
