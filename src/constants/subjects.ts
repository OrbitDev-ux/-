/**
 * 과목 생성 시 선택할 수 있는 프리셋 색상.
 * 학생이 임의 컬러피커보다 빠르게 고를 수 있도록 8개로 제한합니다 (3초 내 선택 가능 UX 목표).
 */
export const SUBJECT_COLOR_PRESETS = [
  "#6366f1", // indigo
  "#ec4899", // pink
  "#f59e0b", // amber
  "#10b981", // emerald
  "#06b6d4", // cyan
  "#8b5cf6", // violet
  "#ef4444", // red
  "#64748b", // slate
] as const;
