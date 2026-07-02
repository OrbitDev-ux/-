import {
  startOfMonth, endOfMonth, startOfWeek, endOfWeek, addDays, isSameMonth, isSameDay,
} from "date-fns";

export interface CalendarDay {
  date: Date;
  isCurrentMonth: boolean;
  isToday: boolean;
}

/**
 * 주 시작을 일요일로 고정한 6주(42일) 그리드를 생성합니다.
 * 항상 6주로 고정하는 이유: 월마다 줄 수가 달라지면(4~6주) 레이아웃이 들썩여
 * UX 일관성이 깨지기 때문입니다.
 */
export function getMonthGrid(year: number, month: number): CalendarDay[] {
  const firstOfMonth = new Date(year, month, 1);
  const gridStart = startOfWeek(startOfMonth(firstOfMonth));
  const today = new Date();

  return Array.from({ length: 42 }, (_, i) => {
    const date = addDays(gridStart, i);
    return {
      date,
      isCurrentMonth: isSameMonth(date, firstOfMonth),
      isToday: isSameDay(date, today),
    };
  });
}

export function getMonthRangeBounds(year: number, month: number) {
  const firstOfMonth = new Date(year, month, 1);
  return {
    rangeStart: startOfWeek(startOfMonth(firstOfMonth)),
    rangeEnd: endOfWeek(endOfMonth(firstOfMonth)),
  };
}
