import type { Priority } from "@/types/database.types";

export const PRIORITY_LABEL: Record<Priority, string> = {
  1: "높음",
  2: "보통",
  3: "낮음",
};

export const PRIORITY_BADGE_VARIANT: Record<Priority, "destructive" | "default" | "secondary"> = {
  1: "destructive",
  2: "default",
  3: "secondary",
};
