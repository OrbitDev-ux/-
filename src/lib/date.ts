import { differenceInCalendarDays, format, isToday, isPast } from "date-fns";
import { ko } from "date-fns/locale";

/** "2026년 6월 29일 (월)" 형식 */
export function formatFullDate(date: string | Date) {
  return format(new Date(date), "yyyy년 M월 d일 (EEE)", { locale: ko });
}

/** "6/29" 형식 (목록 등 좁은 공간) */
export function formatShortDate(date: string | Date) {
  return format(new Date(date), "M/d", { locale: ko });
}

/**
 * D-Day 라벨을 계산합니다.
 * D-0은 "오늘", 미래는 "D-n", 과거는 "지남"으로 표시해 시험 임박도를 직관적으로 보여줍니다.
 */
export function getDDayLabel(date: string | Date) {
  const target = new Date(date);
  if (isToday(target)) return "D-Day";

  const diff = differenceInCalendarDays(target, new Date());
  if (diff > 0) return `D-${diff}`;
  return "종료";
}

export function isOverdue(date: string | Date | null) {
  if (!date) return false;
  const target = new Date(date);
  return isPast(target) && !isToday(target);
}
