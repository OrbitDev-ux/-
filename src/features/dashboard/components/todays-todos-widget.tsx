import Link from "next/link";
import { CheckSquare } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/lib/utils";
import type { Tables } from "@/types/database.types";

interface TodaysTodosWidgetProps {
  todos: Tables<"todos">[];
}

/**
 * 대시보드는 읽기 중심 요약이므로 체크 토글은 제공하지 않고 Todos 페이지로 유도합니다.
 * (위젯에서 mutation까지 처리하면 같은 로직이 두 곳에 중복되어 유지보수성이 떨어짐)
 */
export function TodaysTodosWidget({ todos }: TodaysTodosWidgetProps) {
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle className="flex items-center gap-2">
          <CheckSquare className="h-4 w-4 text-primary" /> 오늘 할 일
        </CardTitle>
        <Link href={ROUTES.todos} className="text-xs text-muted-foreground hover:text-foreground">전체보기</Link>
      </CardHeader>
      <CardContent>
        {todos.length === 0 ? (
          <p className="text-sm text-muted-foreground">오늘 마감인 할 일이 없어요.</p>
        ) : (
          <ul className="flex flex-col gap-2.5">
            {todos.map((todo) => (
              <li key={todo.id} className="flex items-center gap-2.5">
                <Checkbox checked={todo.is_completed} disabled />
                <span className={cn("text-sm", todo.is_completed && "text-muted-foreground line-through")}>
                  {todo.title}
                </span>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
