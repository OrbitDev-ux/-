interface PageHeaderProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
}

/**
 * 모든 대시보드 하위 페이지에서 재사용하는 헤더.
 * 제목/설명/액션 버튼의 위치를 통일해 학생이 어느 화면에서도
 * 같은 위치에서 같은 동작(예: 추가 버튼)을 기대할 수 있게 합니다.
 */
export function PageHeader({ title, description, action }: PageHeaderProps) {
  return (
    <div className="mb-6 flex items-start justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
