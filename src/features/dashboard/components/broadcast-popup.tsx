"use client";

import { useState } from "react";
import { X } from "lucide-react";

interface BroadcastPopupProps {
  id: string;
  title: string;
  content: string;
  color: string;
  dismissible: boolean;
}

const BG_MAP: Record<string, string> = {
  blue:  "border-blue-500/30  bg-blue-950/40",
  green: "border-emerald-500/30 bg-emerald-950/40",
  amber: "border-amber-500/30 bg-amber-950/40",
  red:   "border-red-500/30  bg-red-950/40",
  gray:  "border-zinc-700     bg-zinc-900/60",
};

const STORAGE_KEY = (id: string) => `broadcast_dismissed_${id}`;

export function BroadcastPopup({ id, title, content, color, dismissible }: BroadcastPopupProps) {
  const [dismissed, setDismissed] = useState(() => {
    // SSR safe: sessionStorage는 클라이언트 전용
    if (typeof window === "undefined") return false;
    return sessionStorage.getItem(STORAGE_KEY(id)) === "1";
  });

  if (dismissed) return null;

  const handleDismiss = () => {
    sessionStorage.setItem(STORAGE_KEY(id), "1");
    setDismissed(true);
  };

  const bgClass = BG_MAP[color] ?? BG_MAP["gray"];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
      <div className={`relative w-full max-w-md rounded-2xl border p-6 shadow-2xl backdrop-blur-xl ${bgClass}`}>
        {dismissible && (
          <button
            onClick={handleDismiss}
            className="absolute right-4 top-4 text-zinc-400 hover:text-white"
            aria-label="닫기"
          >
            <X className="h-5 w-5" />
          </button>
        )}
        <h2 className="text-base font-semibold text-white">{title}</h2>
        <p className="mt-2 whitespace-pre-line text-sm text-zinc-300">{content}</p>
        {dismissible && (
          <button
            onClick={handleDismiss}
            className="mt-4 rounded-lg bg-white/10 px-4 py-2 text-sm hover:bg-white/20"
          >
            확인
          </button>
        )}
      </div>
    </div>
  );
}
