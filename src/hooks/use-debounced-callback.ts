"use client";

import { useEffect, useRef } from "react";

/**
 * 값이 바뀐 뒤 delay(ms) 동안 추가 변경이 없을 때만 callback을 실행합니다.
 * Notes 자동저장처럼 "타이핑 멈추면 저장"이 필요한 모든 곳에서 재사용합니다.
 */
export function useDebouncedCallback<T extends unknown[]>(
  callback: (...args: T) => void,
  delay: number,
) {
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const callbackRef = useRef(callback);
  callbackRef.current = callback;

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  return (...args: T) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => callbackRef.current(...args), delay);
  };
}
