"use client";

import { useTranslate } from "@/i18n/language";

import { useState } from "react";
import { WordDialog } from "../_components/word-dialog";
import { SearchField, useListSearch } from "../_components/content-list";
import { Confirm, dateLabel, Empty, Heading, Pagination, Panel, Pending, Pill, QueryError } from "../_components/ui";
import { useAdminAction, useAdminQuery, writeAdmin } from "../_lib/api";
import type { Page, VocabularyWord } from "../_lib/contracts";

export default function VocabularyPage() {
  const t = useTranslate();
  const { input, search, setInput } = useListSearch();
  const [includeInactive, setIncludeInactive] = useState(false);
  const [position, setPosition] = useState({ search: "", page: 1 });
  const page = position.search === search ? position.page : 1;
  const query = useAdminQuery<Page<VocabularyWord>>("vocabulary", { page, pageSize: 10, search: search || undefined, includeInactive });
  return <>
    <Heading title={t("Vocabulary")} description={t("Manage the shared words and paraphrases available to Reading questions.")} action={<WordDialog />} art="vocabulary" />
    <Panel className="grid gap-3">
      <SearchField label={t("Search vocabulary")} placeholder={t("Search by word…")} value={input} onChange={(next) => {
        setInput(next); setPosition({ page: 1, search });
      }} />
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="size-4 accent-primary" checked={includeInactive} onChange={(event) => {
        setIncludeInactive(event.target.checked); setPosition({ page: 1, search });
      }} />{t("Include inactive words")}</label>
    </Panel>
    {query.isPending ? <Pending label={t("Loading vocabulary…")} /> : query.isError ?
      <QueryError error={query.error} retry={() => void query.refetch()} /> : <>
        {query.data.items.length ? <ul className="grid gap-3">
          {query.data.items.map((word) => <li key={word.id}><WordCard word={word} /></li>)}
        </ul> : <Empty title={t("No words found")} description={t("Try another search or add a word to the catalog.")} />}
        <Pagination result={query.data} setPage={(page) => setPosition({ page, search })} />
      </>}
  </>;
}

function WordCard({ word }: { word: VocabularyWord }) {
  const t = useTranslate();
  const remove = useAdminAction(() => writeAdmin("delete", `vocabulary/${word.id}`), ["vocabulary"], "Vocabulary catalog updated.");
  return <Panel className="flex flex-wrap items-start justify-between gap-4">
    <div className="min-w-0 flex-1 space-y-2 wrap-break-word">
      <div className="flex flex-wrap items-center gap-2"><h2 className="text-xl font-semibold">{word.word}</h2><Pill tone={word.isActive ? "success" : "neutral"}>{word.isActive ? t("Active") : t("Inactive")}</Pill></div>
      <p className="text-sm font-medium">{word.paraphrase}</p><p className="text-sm text-muted-foreground">{word.contextSentence}</p>
      <p className="text-xs text-muted-foreground">{t("Updated")} {dateLabel(word.updatedAt)}</p>
    </div>
    <div className="flex flex-wrap gap-2">
      <WordDialog id={word.id} />
      <Confirm label={t("Remove word")} title={t("Remove this word?")} description={t("Words linked to Reading questions become inactive. Unlinked words are permanently deleted.")}
        disabled={remove.isPending} destructive action={() => remove.mutateAsync()} />
    </div>
  </Panel>;
}
