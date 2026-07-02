import {
  LayoutDashboard, BookOpen, CheckSquare, CalendarDays,
  GraduationCap, FileText, FolderOpen, UserRound,
} from "lucide-react";
import { ROUTES } from "@/constants/routes";

export const NAV_ITEMS = [
  { href: ROUTES.dashboard, label: "대시보드", icon: LayoutDashboard },
  { href: ROUTES.subjects, label: "과목", icon: BookOpen },
  { href: ROUTES.todos, label: "할 일", icon: CheckSquare },
  { href: ROUTES.calendar, label: "캘린더", icon: CalendarDays },
  { href: ROUTES.exams, label: "시험", icon: GraduationCap },
  { href: ROUTES.notes, label: "노트", icon: FileText },
  { href: ROUTES.files, label: "자료", icon: FolderOpen },
  { href: ROUTES.profile, label: "프로필", icon: UserRound },
] as const;
