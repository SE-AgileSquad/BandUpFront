"use client";

import { useTranslate } from "@/i18n/language";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ApiError } from "@/types/api";
import { useAdminAction, useAdminQuery, writeAdmin } from "../_lib/api";
import type { VocabularyInput, VocabularyWord } from "../_lib/contracts";
import { EditorFeedback, SaveButton } from "./editor-ui";
import { Field, formData, nonblank, Pending, QueryError, value } from "./ui";

const fields = [["word", "Word or phrase"], ["paraphrase", "Paraphrase"], ["contextSentence", "Context sentence"]] as const;

export function WordDialog({ id, initialWord, onCreated }: {
  id?: string; initialWord?: string; onCreated?: (id: string) => void;
}) {
  const t = useTranslate();
  const [open, setOpen] = useState(false);
  const query = useAdminQuery<VocabularyWord>(`vocabulary/${id}`, undefined, open && Boolean(id));
  const save = useAdminAction<{ id: string } | void, VocabularyInput>(
    (input) => id ? writeAdmin("put", `vocabulary/${id}`, input) : writeAdmin<{ id: string }>("post", "vocabulary", input),
    ["vocabulary"], id ? t("Word updated.") : t("Word created."), (result) => {
      if (result) onCreated?.(result.id);
      setOpen(false);
    });
  const duplicate = save.error instanceof ApiError && save.error.status === 409;
  const fieldError = duplicate ? null : save.error;

  return <Dialog open={open} onOpenChange={(next) => {
    if (save.isPending) return;
    if (next) save.reset();
    setOpen(next);
  }}>
    <DialogTrigger asChild><Button type="button" variant={id || onCreated ? "outline" : "default"}>{!id && <Plus aria-hidden />}{id ? t("Edit word") : t("Add word")}</Button></DialogTrigger>
    <DialogContent showCloseButton={!save.isPending} className="max-h-[90dvh] overflow-auto rounded-card">
      <DialogHeader><DialogTitle>{id ? t("Edit vocabulary") : t("Add vocabulary")}</DialogTitle><DialogDescription>{onCreated ? t("Add a word to the catalog and select it for this question.") : t("Save a word, its paraphrase and an example sentence.")}</DialogDescription></DialogHeader>
      {id && !query.data ? query.isError ? <QueryError error={query.error} retry={() => void query.refetch()} /> : <Pending label={t("Loading word…")} /> :
        <form className="grid gap-4" onSubmit={(event) => {
          event.stopPropagation();
          const data = formData(event);
          if (!save.isPending) save.mutate({ word: value(data, "word"), paraphrase: value(data, "paraphrase"), contextSentence: value(data, "contextSentence") });
        }}>
          <fieldset disabled={save.isPending} className="grid gap-3">
            {fields.map(([name, label]) => <Field key={name} name={name} label={label} error={fieldError}
              hint={name === "word" && duplicate ? <span role="alert" className="font-medium text-destructive">{t("This word or phrase already exists in the vocabulary catalog.")}</span> : undefined}>{(props) =>
              name === "contextSentence" ? <textarea dir="ltr" lang="en" {...props} defaultValue={query.data?.[name]} rows={3} required onInput={nonblank} /> :
                <input dir="ltr" lang="en" {...props} defaultValue={query.data?.[name] ?? (name === "word" ? initialWord : undefined)}
                  aria-invalid={props["aria-invalid"] || (name === "word" && duplicate)}
                  required onInput={(event) => {
                    nonblank(event);
                    if (name === "word" && duplicate) save.reset();
                  }} />}</Field>)}
          </fieldset>
          <EditorFeedback error={fieldError} fields={fields.map(([name]) => name)} />
          <DialogFooter><Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={save.isPending}>{t("Cancel")}</Button>
            <SaveButton pending={save.isPending}>{onCreated ? t("Save and select word") : t("Save word")}</SaveButton></DialogFooter>
        </form>}
    </DialogContent>
  </Dialog>;
}
