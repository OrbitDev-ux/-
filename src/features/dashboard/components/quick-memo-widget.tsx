"use client";

import { useState, useTransition } from "react";
import { StickyNote, Loader2 } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useDebouncedCallback } from "@/hooks/use-debounced-callback";
import { saveQuickMemoAction } from "@/features/dashboard/actions/quick-memo.actions";

interface QuickMemoWidgetProps {
  initialContent: string;
}

export function QuickMemoWidget({ initialContent }: QuickMemoWidgetProps) {
  const [content, setContent] = useState(initialContent);
  const [isPending, startTransition] = useTransition();

  const triggerSave = useDebouncedCallback((value: string) => {
    startTransition(() => {
      saveQuickMemoAction(value);
    });
  }, 800);

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle className="flex items-center gap-2">
          <StickyNote className="h-4 w-4 text-primary" /> 빠른 메모
        </CardTitle>
        {isPending && <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />}
      </CardHeader>
      <CardContent>
        <Textarea
          value={content}
          onChange={(e) => {
            setContent(e.target.value);
            triggerSave(e.target.value);
          }}
          placeholder="생각나는 걸 빠르게 적어두세요. 자동으로 저장돼요."
          maxLength={2000}
          className="min-h-32 resize-none border-none bg-secondary/50 focus-visible:ring-1"
        />
      </CardContent>
    </Card>
  );
}
