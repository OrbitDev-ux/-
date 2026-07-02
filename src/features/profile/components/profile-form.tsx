"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  updateProfileAction, type ProfileActionState,
} from "@/features/profile/actions/profile.actions";

const initialState: ProfileActionState = {};

interface ProfileFormProps {
  displayName: string;
  email: string;
}

export function ProfileForm({ displayName, email }: ProfileFormProps) {
  const [state, formAction, isPending] = useActionState(updateProfileAction, initialState);

  return (
    <form action={formAction} className="flex max-w-sm flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="displayName">이름</Label>
        <Input id="displayName" name="displayName" defaultValue={displayName} maxLength={50} required />
        {state.fieldErrors?.displayName && (
          <p className="text-sm text-destructive">{state.fieldErrors.displayName[0]}</p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <Label>이메일</Label>
        <Input value={email} disabled />
        <p className="text-xs text-muted-foreground">이메일은 변경할 수 없습니다.</p>
      </div>

      {state.error && <p className="text-sm text-destructive">{state.error}</p>}
      {state.success && <p className="text-sm text-success">저장되었습니다.</p>}

      <Button type="submit" disabled={isPending} className="w-fit">
        {isPending ? "저장 중..." : "저장"}
      </Button>
    </form>
  );
}
