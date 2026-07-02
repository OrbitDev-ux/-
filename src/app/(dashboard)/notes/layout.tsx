import { createClient } from "@/lib/supabase/server";
import { NoteList } from "@/features/notes/components/note-list";
import { NewNoteButton } from "@/features/notes/components/new-note-button";

/**
 * Notes만 2단(목록+에디터) 레이아웃을 씁니다. 다른 도메인과 구조가 달라서
 * 공용 레이아웃에 넣지 않고 notes 세그먼트 전용 layout으로 분리했습니다.
 */
export default async function NotesLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: notes } = await supabase
    .from("notes")
    .select("*")
    .order("updated_at", { ascending: false });

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[260px_1fr]">
      <div className="flex flex-col gap-3 lg:border-r lg:border-border lg:pr-4">
        <NewNoteButton />
        <NoteList notes={notes ?? []} />
      </div>
      <div>{children}</div>
    </div>
  );
}
