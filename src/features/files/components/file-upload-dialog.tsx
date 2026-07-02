"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { Plus, UploadCloud } from "lucide-react";
import {
  Dialog, DialogTrigger, DialogContent, DialogHeader,
  DialogTitle, DialogFooter, DialogClose,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { SubjectSelect } from "@/features/subjects/components/subject-select";
import { uploadFileAction, type FileActionState } from "@/features/files/actions/files.actions";
import { ALLOWED_MIME_TYPES, MAX_FILE_SIZE_BYTES } from "@/lib/validations/file";
import { formatFileSize } from "@/lib/format";
import type { Tables } from "@/types/database.types";

const initialState: FileActionState = {};

interface FileUploadDialogProps {
  subjects: Tables<"subjects">[];
}

export function FileUploadDialog({ subjects }: FileUploadDialogProps) {
  const [open, setOpen] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [sizeError, setSizeError] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction, isPending] = useActionState(uploadFileAction, initialState);

  useEffect(() => {
    if (!isPending && !state.error && open && fileName) {
      setOpen(false);
      setFileName(null);
      formRef.current?.reset();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPending]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4" /> 파일 업로드
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>파일 업로드</DialogTitle>
        </DialogHeader>
        <form ref={formRef} action={formAction} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="file">파일 (PDF, 이미지, 문서 / 최대 25MB)</Label>
            <label
              htmlFor="file"
              className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border border-dashed border-border px-4 py-8 text-center hover:bg-secondary"
            >
              <UploadCloud className="h-6 w-6 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">
                {fileName ?? "클릭해서 파일을 선택하세요"}
              </span>
            </label>
            <input
              id="file"
              name="file"
              type="file"
              required
              accept={ALLOWED_MIME_TYPES.join(",")}
              className="sr-only"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                setFileName(f.name);
                setSizeError(f.size > MAX_FILE_SIZE_BYTES ? `파일이 너무 큽니다 (${formatFileSize(f.size)})` : null);
              }}
            />
            {sizeError && <p className="text-sm text-destructive">{sizeError}</p>}
          </div>

          <div className="flex flex-col gap-2">
            <Label>과목</Label>
            <SubjectSelect subjects={subjects} name="subjectId" />
          </div>

          {state.error && <p className="text-sm text-destructive">{state.error}</p>}

          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">취소</Button>
            </DialogClose>
            <Button type="submit" disabled={isPending || !!sizeError}>
              {isPending ? "업로드 중..." : "업로드"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
