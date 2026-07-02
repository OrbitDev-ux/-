"use client";

import { FolderOpen, FileIcon, Image as ImageIcon, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/empty-state";
import { ConfirmDeleteButton } from "@/components/shared/confirm-delete-button";
import { deleteFileAction, getFileSignedUrlAction } from "@/features/files/actions/files.actions";
import { formatFileSize } from "@/lib/format";
import { formatShortDate } from "@/lib/date";
import type { Tables } from "@/types/database.types";

interface FileListProps {
  files: Tables<"files">[];
  subjects: Tables<"subjects">[];
}

export function FileList({ files, subjects }: FileListProps) {
  if (files.length === 0) {
    return (
      <EmptyState
        icon={FolderOpen}
        title="업로드된 자료가 없어요"
        description="PDF, 이미지, 문서를 업로드해서 한 곳에 보관하세요."
      />
    );
  }

  const subjectById = new Map(subjects.map((s) => [s.id, s]));

  const handleOpen = async (storagePath: string) => {
    const url = await getFileSignedUrlAction(storagePath);
    if (!url) {
      toast.error("파일을 여는 데 실패했습니다.");
      return;
    }
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {files.map((file) => {
        const subject = file.subject_id ? subjectById.get(file.subject_id) : undefined;
        const Icon = file.mime_type.startsWith("image/") ? ImageIcon : FileIcon;

        return (
          <Card key={file.id} className="flex flex-col gap-3 p-4">
            <div className="flex items-start justify-between">
              <Icon className="h-7 w-7 text-muted-foreground" />
              <ConfirmDeleteButton
                itemLabel={`'${file.file_name}'`}
                onDelete={() => deleteFileAction(file.id, file.storage_path)}
              />
            </div>
            <div>
              <p className="truncate text-sm font-medium" title={file.file_name}>{file.file_name}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {formatFileSize(file.size_bytes)} · {formatShortDate(file.created_at)}
              </p>
              {subject && (
                <span className="mt-1 inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                  <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: subject.color }} />
                  {subject.name}
                </span>
              )}
            </div>
            <Button variant="outline" size="sm" onClick={() => handleOpen(file.storage_path)}>
              <ExternalLink className="h-3.5 w-3.5" /> 열기
            </Button>
          </Card>
        );
      })}
    </div>
  );
}
