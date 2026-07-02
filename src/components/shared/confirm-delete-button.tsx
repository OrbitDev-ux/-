"use client";

import { useState, useTransition } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
  DialogDescription, DialogFooter, DialogClose,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface ConfirmDeleteButtonProps {
  itemLabel: string;
  onDelete: () => Promise<void>;
}

/**
 * 삭제는 되돌릴 수 없는 동작이므로 항상 확인 다이얼로그를 거칩니다.
 * 모든 feature(과목/할 일/시험/노트/파일)가 이 컴포넌트 하나를 공유합니다.
 */
export function ConfirmDeleteButton({ itemLabel, onDelete }: ConfirmDeleteButtonProps) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const handleConfirm = () => {
    startTransition(async () => {
      try {
        await onDelete();
        toast.success(`${itemLabel}을(를) 삭제했습니다.`);
        setOpen(false);
      } catch {
        toast.error("삭제 중 문제가 발생했습니다.");
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Button variant="ghost" size="icon" aria-label="삭제" onClick={() => setOpen(true)}>
        <Trash2 className="h-4 w-4 text-destructive" />
      </Button>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{itemLabel}을(를) 삭제할까요?</DialogTitle>
          <DialogDescription>이 작업은 되돌릴 수 없습니다.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">취소</Button>
          </DialogClose>
          <Button variant="destructive" onClick={handleConfirm} disabled={isPending}>
            {isPending ? "삭제 중..." : "삭제"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
