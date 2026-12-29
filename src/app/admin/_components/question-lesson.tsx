"use client";

import { useTranslate } from "@/i18n/language";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAdminQuery } from "../_lib/api";
import type { Lesson, LessonSummary, Page, QuestionType } from "../_lib/contracts";
import { SearchField, useListSearch } from "./content-list";
import { Pagination, QueryError } from "./ui";

export function SelectedLesson({ id, remove }: { id: string; remove?: () => void }) {
  const t = useTranslate();
  const lesson = useAdminQuery<Lesson>(`lessons/${id}`);
  const title = lesson.data?.title ?? (lesson.isPending ? t("Loading lesson…") : t("Lesson unavailable"));

  return <div className="flex flex-wrap items-center gap-2 text-sm">
    <span className="min-w-0 wrap-break-word rounded-xl bg-primary-soft px-2 py-1">
      {title}{lesson.data && lesson.data.status !== "Published" && ` (${lesson.data.status})`}
    </span>
    {remove && <Button type="button" variant="ghost" size="icon" className="size-7 shrink-0" aria-label={t("Clear linked lesson")} onClick={remove}><X aria-hidden /></Button>}
  </div>;
}

export function QuestionLessonPicker({ questionType, selected, onChange }: {
  questionType: QuestionType; selected: string | null; onChange: (id: string | null) => void;
}) {
  const t = useTranslate();
  const { input, search, setInput } = useListSearch();
  const [browse, setBrowse] = useState(false);
  const [position, setPosition] = useState({ search: "", page: 1 });
  const page = position.search === search ? position.page : 1;
  const lessons = useAdminQuery<Page<LessonSummary>>("lessons/suggestions", { questionType, page, pageSize: 5, search: search || undefined }, browse);

  return <div className="grid gap-3 rounded-xl border p-3">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h3 className="text-sm font-semibold">{t("Linked lesson")} <span className="font-normal text-muted-foreground">{t("(optional)")}</span></h3>
      <Button type="button" size="sm" variant="outline" aria-expanded={browse} onClick={() => setBrowse(!browse)}>
        {browse ? t("Close lessons") : t("Browse lessons")}
      </Button>
    </div>
    {selected && <SelectedLesson id={selected} remove={() => onChange(null)} />}
    {browse && <>
      <SearchField label={t("Search lessons")} placeholder={t("Search published lessons by title…")} value={input} onChange={(next) => {
        setInput(next);
        setPosition({ page: 1, search });
      }} />
      {lessons.isPending ? <p role="status" className="text-sm text-muted-foreground">{t("Loading lessons…")}</p> :
        lessons.isError ? <QueryError error={lessons.error} retry={() => void lessons.refetch()} /> : <>
          {lessons.data.items.map((lesson) => <Button key={lesson.id} type="button" variant="outline" disabled={selected === lesson.id}
            className="h-auto min-h-9 justify-start whitespace-normal" onClick={() => { onChange(lesson.id); setBrowse(false); }}>
            <Plus aria-hidden />{lesson.title}
          </Button>)}
          {!lessons.data.items.length && <p className="text-sm text-muted-foreground">{t("No matching published lessons.")}</p>}
          <Pagination result={lessons.data} setPage={(page) => setPosition({ page, search })} />
        </>}
    </>}
  </div>;
}
