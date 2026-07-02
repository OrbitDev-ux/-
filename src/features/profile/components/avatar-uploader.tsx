"use client";

import { useRef, useState, useTransition } from "react";
import { Camera } from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { updateAvatarAction } from "@/features/profile/actions/profile.actions";

interface AvatarUploaderProps {
  displayName: string;
  avatarUrl: string | null;
}

export function AvatarUploader({ displayName, avatarUrl }: AvatarUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(avatarUrl);
  const [isPending, startTransition] = useTransition();
  const initial = displayName.charAt(0).toUpperCase();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const localPreview = URL.createObjectURL(file);
    setPreview(localPreview);

    const formData = new FormData();
    formData.set("avatar", file);

    startTransition(async () => {
      const result = await updateAvatarAction(formData);
      if (result.error) {
        toast.error(result.error);
        setPreview(avatarUrl);
      } else {
        toast.success("프로필 사진을 변경했습니다.");
      }
    });
  };

  return (
    <div className="relative inline-block">
      <Avatar className="h-20 w-20">
        {preview && <AvatarImage src={preview} alt={displayName} />}
        <AvatarFallback className="text-xl">{initial}</AvatarFallback>
      </Avatar>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={isPending}
        aria-label="프로필 사진 변경"
        className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full border border-border bg-card shadow-sm hover:bg-secondary disabled:opacity-50"
      >
        <Camera className="h-3.5 w-3.5" />
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="sr-only"
        onChange={handleChange}
      />
    </div>
  );
}
