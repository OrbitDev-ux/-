import Link from "next/link";
import { GraduationCap } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ROUTES } from "@/constants/routes";
import { getDDayLabel } from "@/lib/date";
import type { Tables } from "@/types/database.types";

interface UpcomingExamsWidgetProps {
  exams: Tables<"exams">[];
}

export function UpcomingExamsWidget({ exams }: UpcomingExamsWidgetProps) {
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle className="flex items-center gap-2">
          <GraduationCap className="h-4 w-4 text-primary" /> 시험 D-Day
        </CardTitle>
        <Link href={ROUTES.exams} className="text-xs text-muted-foreground hover:text-foreground">전체보기</Link>
      </CardHeader>
      <CardContent>
        {exams.length === 0 ? (
          <p className="text-sm text-muted-foreground">다가오는 시험이 없어요.</p>
        ) : (
          <ul className="flex flex-col gap-2.5">
            {exams.map((exam) => (
              <li key={exam.id} className="flex items-center justify-between">
                <span className="text-sm">{exam.title}</span>
                <Badge variant="destructive">{getDDayLabel(exam.exam_date)}</Badge>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
