"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { SearchField, useListSearch } from "../_components/content-list";
import { EditorFeedback, SaveButton } from "../_components/editor-ui";
import { Confirm, dateLabel, Empty, Field, formData, Heading, nonblank, Pagination, Panel, Pending, Pill, QueryError, value } from "../_components/ui";
import { useAdminAction, useAdminQuery, writeAdmin } from "../_lib/api";
import type { Page, VocabularyInput, VocabularyWord } from "../_lib/contracts";

const fields = [["word", "Word or phrase"], ["paraphrase", "Paraphrase"], ["contextSentence", "Context sentence"]] as const;

export default function VocabularyPage() {
  const { input, search, setInput } = useListSearch();
  const [includeInactive, setIncludeInactive] = useState(false);
  const [position, setPosition] = useState({ search: "", page: 1 });
  const page = position.search === search ? position.page : 1;
  const query = useAdminQuery<Page<VocabularyWord>>("vocabulary", { page, pageSize: 10, search: search || undefined, includeInactive });
  return <>
    <Heading title="Vocabulary" description="Manage the shared words and paraphrases available to Reading questions." action={<WordDialog />} />
    <Panel className="grid gap-3">
      <SearchField label="Search vocabulary" placeholder="Search by word…" value={input} onChange={(next) => {
        setInput(next); setPosition({ page: 1, search });
      }} />
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="size-4 accent-primary" checked={includeInactive} onChange={(event) => {
        setIncludeInactive(event.target.checked); setPosition({ page: 1, search });
      }} />Include inactive words</label>
    </Panel>
    {query.isPending ? <Pending label="Loading vocabulary…" /> : query.isError ?
      <QueryError error={query.error} retry={() => void query.refetch()} /> : <>
        {query.data.items.length ? <ul className="grid gap-3">
          {query.data.items.map((word) => <li key={word.id}><WordCard word={word} /></li>)}
        </ul> : <Empty title="No words found" description="Try another search or add a word to the catalog." />}
        <Pagination result={query.data} setPage={(page) => setPosition({ page, search })} />
      </>}
  </>;
}

function WordCard({ word }: { word: VocabularyWord }) {
  const remove = useAdminAction(() => writeAdmin("delete", `vocabulary/${word.id}`), ["vocabulary"], "Vocabulary catalog updated.");
  return <Panel className="flex flex-wrap items-start justify-between gap-4">
    <div className="min-w-0 flex-1 space-y-2 wrap-break-word">
      <div className="flex flex-wrap items-center gap-2"><h2 className="text-xl font-semibold">{word.word}</h2><Pill tone={word.isActive ? "success" : "neutral"}>{word.isActive ? "Active" : "Inactive"}</Pill></div>
      <p className="text-sm font-medium">{word.paraphrase}</p><p className="text-sm text-muted-foreground">{word.contextSentence}</p>
      <p className="text-xs text-muted-foreground">Updated {dateLabel(word.updatedAt)}</p>
    </div>
    <div className="flex flex-wrap gap-2">
      <WordDialog id={word.id} />
      <Confirm label="Remove word" title="Remove this word?" description="Words linked to Reading questions become inactive. Unlinked words are permanently deleted."
        disabled={remove.isPending} destructive action={() => remove.mutateAsync()} />
    </div>
  </Panel>;
}

function WordDialog({ id }: { id?: string }) {
  const [open, setOpen] = useState(false);
  const query = useAdminQuery<VocabularyWord>(`vocabulary/${id}`, undefined, open && Boolean(id));
  const save = useAdminAction((input: VocabularyInput) => writeAdmin(id ? "put" : "post", id ? `vocabulary/${id}` : "vocabulary", input),
    ["vocabulary"], id ? "Word updated." : "Word created.", () => setOpen(false));
  return <Dialog open={open} onOpenChange={(next) => {
    if (save.isPending) return;
    if (next) save.reset();
    setOpen(next);
  }}>
    <DialogTrigger asChild><Button type="button" variant={id ? "outline" : "default"}>{!id && <Plus aria-hidden />}{id ? "Edit word" : "Add word"}</Button></DialogTrigger>
    <DialogContent showCloseButton={!save.isPending} className="max-h-[90dvh] overflow-auto rounded-card">
      <DialogHeader><DialogTitle>{id ? "Edit vocabulary" : "Add vocabulary"}</DialogTitle><DialogDescription>Save a word, its paraphrase and an example sentence.</DialogDescription></DialogHeader>
      {id && !query.data ? query.isError ? <QueryError error={query.error} retry={() => void query.refetch()} /> : <Pending label="Loading word…" /> :
        <form className="grid gap-4" onSubmit={(event) => {
          const data = formData(event);
          if (!save.isPending) save.mutate({ word: value(data, "word"), paraphrase: value(data, "paraphrase"), contextSentence: value(data, "contextSentence") });
        }}>
          <fieldset disabled={save.isPending} className="grid gap-3">
            {fields.map(([name, label]) => <Field key={name} name={name} label={label} error={save.error}>{(props) =>
              name === "contextSentence" ? <textarea {...props} defaultValue={query.data?.[name]} rows={3} required onInput={nonblank} /> :
                <input {...props} defaultValue={query.data?.[name]} required onInput={nonblank} />}</Field>)}
          </fieldset>
          <EditorFeedback error={save.error} fields={fields.map(([name]) => name)} />
          <DialogFooter><Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={save.isPending}>Cancel</Button>
            <SaveButton pending={save.isPending}>Save word</SaveButton></DialogFooter>
        </form>}
    </DialogContent>
  </Dialog>;
}
