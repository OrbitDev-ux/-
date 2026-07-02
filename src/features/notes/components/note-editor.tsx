"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { Cloud, CheckCircle2, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ConfirmDeleteButton } from "@/components/shared/confirm-delete-button";
import { useDebouncedCallback } from "@/hooks/use-debounced-callback";
import { autosaveNoteAction, deleteNoteAction } from "@/features/notes/actions/notes.actions";
import { ROUTES } from "@/constants/routes";
import type { Tables } from "@/types/database.types";

// react-markdown은 번들 크기가 있으므로 "미리보기" 탭을 열 때만 로드합니다 (코드 스플리팅).
const MarkdownPreview = dynamic(() => import("@/features/notes/components/markdown-preview"), {
  loading: () => <p className="text-sm text-muted-foreground">미리보기 불러오는 중...</p>,
  ssr: false,
});

type SaveStatus = "idle" | "saving" | "saved";

interface NoteEditorProps {
  note: Tables<"notes">;
}

export function NoteEditor({ note }: NoteEditorProps) {
  const router = useRouter();
  const [title, setTitle] = useState(note.title);
  const [content, setContent] = useState(note.content_md ?? "");
  const [status, setStatus] = useState<SaveStatus>("idle");
  const [isPending, startTransition] = useTransition();
  const latestRef = useRef({ title: note.title, content: note.content_md ?? "" });

  const triggerSave = useDebouncedCallback((nextTitle: string, nextContent: string) => {
    latestRef.current = { title: nextTitle, content: nextContent };
    setStatus("saving");
    startTransition(async () => {
      const result = await autosaveNoteAction({
        noteId: note.id,
        title: nextTitle,
        contentMd: nextContent,
      });
      setStatus(result.ok ? "saved" : "idle");
    });
  }, 800);

  const handleTitleChange = (value: string) => {
    setTitle(value);
    triggerSave(value, content);
  };

  const handleContentChange = (value: string) => {
    setContent(value);
    triggerSave(title, value);
  };

  return (
    <div className="flex h-full flex-col">
      <div className="mb-3 flex items-center gap-3">
        <Input
          value={title}
          onChange={(e) => handleTitleChange(e.target.value)}
          placeholder="제목 없음"
          maxLength={200}
          className="border-none px-0 text-xl font-semibold shadow-none focus-visible:ring-0"
        />
        <SaveIndicator status={status} isPending={isPending} />
        <ConfirmDeleteButton
          itemLabel="이 노트"
          onDelete={async () => {
            await deleteNoteAction(note.id);
            router.push(ROUTES.notes);
          }}
        />
      </div>

      <Tabs defaultValue="write" className="flex flex-1 flex-col">
        <TabsList className="w-fit">
          <TabsTrigger value="write">작성</TabsTrigger>
          <TabsTrigger value="preview">미리보기</TabsTrigger>
        </TabsList>

        <TabsContent value="write" className="flex-1">
          <textarea
            value={content}
            onChange={(e) => handleContentChange(e.target.value)}
            placeholder="Markdown으로 자유롭게 작성하세요. 자동으로 저장됩니다."
            className="h-[60vh] w-full resize-none rounded-xl border border-border bg-background p-4 font-mono text-sm leading-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </TabsContent>

        <TabsContent value="preview" className="flex-1">
          <div className="h-[60vh] overflow-y-auto rounded-xl border border-border bg-background p-4">
            <MarkdownPreview content={content} />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function SaveIndicator({ status, isPending }: { status: SaveStatus; isPending: boolean }) {
  if (isPending || status === "saving") {
    return (
      <span className="flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
        <Loader2 className="h-3.5 w-3.5 animate-spin" /> 저장 중
      </span>
    );
  }
  if (status === "saved") {
    return (
      <span className="flex shrink-0 items-center gap-1 text-xs text-success">
        <CheckCircle2 className="h-3.5 w-3.5" /> 저장됨
      </span>
    );
  }
  return (
    <span className="flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
      <Cloud className="h-3.5 w-3.5" />
    </span>
  );
}
