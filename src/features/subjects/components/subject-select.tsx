"use client";

import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import type { Tables } from "@/types/database.types";

interface SubjectSelectProps {
  subjects: Tables<"subjects">[];
  name: string;
  defaultValue?: string | null;
}

const NONE_VALUE = "__none__";

/**
 * Radix Select는 빈 문자열 value를 허용하지 않으므로 "없음"을 위한
 * 별도 sentinel 값(NONE_VALUE)을 쓰고, 폼 제출 시 서버에서 null로 변환합니다.
 */
export function SubjectSelect({ subjects, name, defaultValue }: SubjectSelectProps) {
  return (
    <Select name={name} defaultValue={defaultValue ?? NONE_VALUE}>
      <SelectTrigger>
        <SelectValue placeholder="과목 선택 (선택)" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={NONE_VALUE}>과목 없음</SelectItem>
        {subjects.map((subject) => (
          <SelectItem key={subject.id} value={subject.id}>
            <span className="inline-flex items-center gap-2">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: subject.color }} />
              {subject.name}
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export { NONE_VALUE as SUBJECT_NONE_VALUE };
