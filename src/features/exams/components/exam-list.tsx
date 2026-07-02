"use client";

import { GraduationCap } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/shared/empty-state";
import { ConfirmDeleteButton } from "@/components/shared/confirm-delete-button";
import { ExamFormDialog } from "@/features/exams/components/exam-form-dialog";
import { deleteExamAction } from "@/features/exams/actions/exams.actions";
import { formatFullDate, getDDayLabel } from "@/lib/date";
import { cn } from "@/lib/utils";
import type { Tables } from "@/types/database.types";

interface ExamListProps {
  exams: Tables<"exams">[];
  subjects: Tables<"subjects">[];
}

export function ExamList({ exams, subjects }: ExamListProps) {
  if (exams.length === 0) {
    return (
      <EmptyState
        icon={GraduationCap}
        title="등록된 시험이 없어요"
        description="시험 일정을 등록하면 D-Day를 자동으로 계산해드려요."
      />
    );
  }

  const subjectById = new Map(subjects.map((s) => [s.id, s]));

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {exams.map((exam) => {
        const subject = exam.subject_id ? subjectById.get(exam.subject_id) : undefined;
        const dDay = getDDayLabel(exam.exam_date);
        const isUrgent = dDay.startsWith("D-") && Number(dDay.slice(2)) <= 7;

        return (
          <Card key={exam.id} className="p-4">
            <div className="flex items-start justify-between">
              <Badge variant={isUrgent || dDay === "D-Day" ? "destructive" : "default"} className="text-sm">
                {dDay}
              </Badge>
              <div className="flex items-center -mr-2 -mt-1">
                <ExamFormDialog subjects={subjects} exam={exam} />
                <ConfirmDeleteButton itemLabel={`'${exam.title}'`} onDelete={() => deleteExamAction(exam.id)} />
              </div>
            </div>
            <p className={cn("mt-3 font-semibold")}>{exam.title}</p>
            <p className="mt-1 text-sm text-muted-foreground">{formatFullDate(exam.exam_date)}</p>
            {subject && (
              <span className="mt-2 inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: subject.color }} />
                {subject.name}
              </span>
            )}
          </Card>
        );
      })}
    </div>
  );
}
