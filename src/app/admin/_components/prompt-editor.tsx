"use client";

import { useTranslate } from "@/i18n/language";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useAdminAction, useAdminQuery, writeAdmin } from "../_lib/api";
import { isResourceId, type Prompt, type PromptInput } from "../_lib/contracts";
import { useUnsavedChanges } from "../_lib/use-unsaved";
import { Confirm, dateLabel, Empty, Field, formData, intRange, nonblank, Panel, Pill, value } from "./ui";
import { EditorFeedback, EditorHeading, EditorLoading, Preview, SaveButton } from "./editor-ui";
import { ContentPhoto } from "./content-photo";

const back = { href: "/admin/prompts", label: "Writing Prompts" };
const fields = ["title", "taskText", "essayType", "minWords", "maxWords", "durationMinutes"];

export function PromptEditor({ id }: { id: string }) {
  const t = useTranslate();
  const isNew = id === "new";
  const valid = isResourceId(id);
  const query = useAdminQuery<Prompt>(`writing-prompts/${id}`, undefined, valid);
  if (isNew) return <PromptForm />;
  if (!valid) return <><EditorHeading resource="prompt" title={t("Prompt unavailable")} back={back} /><Empty title={t("Prompt not found")} /></>;
  if (query.isError || !query.data) return <EditorLoading resource="prompt" back={back} error={query.error} retry={() => void query.refetch()} />;
  return <PromptForm key={id} prompt={query.data} />;
}

function PromptForm({ prompt }: { prompt?: Prompt }) {
  const t = useTranslate();
  const router = useRouter();
  const [dirty, setDirty] = useState(false);
  const [minimum, setMinimum] = useState(prompt?.minWords ?? 100);
  const collection = "writing-prompts";
  const path = `${collection}/${prompt?.id}`;
  const resources = [collection];
  const save = useAdminAction(
    async (input: PromptInput) => prompt ? writeAdmin("put", path, input) : writeAdmin<{ id: string }>("post", collection, input),
    resources, prompt ? t("Draft saved.") : t("Draft created."),
    (result) => { setDirty(false); if (result) router.replace(`${back.href}/${result.id}`); },
  );
  const update = useAdminAction((action: "publish" | "archive") => writeAdmin("post", `${path}/${action}`), resources, "Prompt status updated.");
  const duplicate = useAdminAction(() => writeAdmin<{ id: string }>("post", `${path}/duplicate`), resources, "Draft duplicated.",
    ({ id }) => router.push(`${back.href}/${id}`));
  const remove = useAdminAction(() => writeAdmin("delete", path), resources, "Draft deleted.", () => router.replace(back.href));
  const busy = save.isPending || update.isPending || duplicate.isPending || remove.isPending;
  useUnsavedChanges(dirty);

  return <>
    <EditorHeading resource="writing prompt" title={prompt?.title} status={prompt?.status} back={back}><Pill tone="brand">{t("Writing · Task 2")}</Pill></EditorHeading>
    {prompt?.isReadOnly ? <>
      <Panel className="space-y-2">
        <h2 className="text-xl font-semibold">{t("Prompt details")}</h2>
        <p className="text-sm text-muted-foreground">{prompt.essayType} · {prompt.minWords}–{prompt.maxWords} {t("words ·")} {prompt.durationMinutes} {t("minutes · Updated")} {dateLabel(prompt.updatedAt)}</p>
        <p className="text-sm text-muted-foreground">{t("Duplicate this prompt to edit a new draft.")}</p>
      </Panel>
      <Preview title={t("Task text")} text={prompt.taskText} />
    </> : <Panel>
      <form className="space-y-4" onChange={() => setDirty(true)} onSubmit={(event) => {
        const data = formData(event);
        if (!busy) save.mutate({
          title: value(data, "title"), taskText: value(data, "taskText"), essayType: value(data, "essayType"),
          minWords: Number(data.get("minWords")), maxWords: Number(data.get("maxWords")),
          durationMinutes: Number(data.get("durationMinutes")),
        });
      }}>
        <h2 className="text-xl font-semibold">{t("Prompt details")}</h2>
        <fieldset className="grid gap-4" disabled={busy}>
          <Field label={t("Title")} name="title" error={save.error}>{(props) => <input dir="ltr" lang="en" {...props} defaultValue={prompt?.title} maxLength={320} required onInput={nonblank} />}</Field>
          <Field label={t("Task text")} name="taskText" error={save.error}>{(props) => <textarea dir="ltr" lang="en" {...props} defaultValue={prompt?.taskText} rows={8} required onInput={nonblank} />}</Field>
          <Field label={t("Essay type")} name="essayType" error={save.error}>{(props) => <input dir="ltr" lang="en" {...props} defaultValue={prompt?.essayType ?? "Opinion essay"} maxLength={100} required onInput={nonblank} />}</Field>
          <Field label={t("Duration (minutes)")} name="durationMinutes" error={save.error}>{(props) => <input dir="ltr" lang="en" {...props} type="number" min={1} max={2147483647} step={1} defaultValue={prompt?.durationMinutes ?? 40} required />}</Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t("Minimum words")} name="minWords" error={save.error}>{(props) => <input dir="ltr" lang="en" {...props} type="number" {...intRange} min={1} defaultValue={minimum}
              onChange={(event) => setMinimum(event.currentTarget.valueAsNumber || 1)} required />}</Field>
            <Field label={t("Maximum words")} name="maxWords" error={save.error}>{(props) => <input dir="ltr" lang="en" {...props} type="number" {...intRange} min={Math.max(1, minimum)} defaultValue={prompt?.maxWords ?? 350} required />}</Field>
          </div>
        </fieldset>
        <EditorFeedback error={save.error} fields={fields}><SaveButton pending={save.isPending} disabled={busy || Boolean(prompt && !dirty)}>{prompt ? t("Save draft") : t("Create draft")}</SaveButton></EditorFeedback>
      </form>
    </Panel>}
    {prompt && <ContentPhoto path={path} photo={prompt.photo} readOnly={prompt.isReadOnly} />}
    {prompt && <Panel className="space-y-3">
      <h2 className="text-xl font-semibold">{t("Publication")}</h2>
      {!prompt.isReadOnly && <Preview title={t("Saved task preview")} text={prompt.taskText} />}
      {dirty && <p className="text-sm text-muted-foreground">{t("Save your changes before publishing or duplicating.")}</p>}
      <div className="flex flex-wrap gap-2">
        {prompt.status === "Draft" && <>
          {(prompt.minWords !== 100 || prompt.maxWords !== 350) && <p className="w-full text-sm text-muted-foreground">{t("Publishing requires a word range of 100–350.")}</p>}
          <Confirm label={t("Publish prompt")} title={t("Publish this prompt?")} description={t("The published prompt becomes read-only. To edit it later, create a new draft copy.")} action={() => update.mutateAsync("publish")} disabled={dirty || busy || prompt.minWords !== 100 || prompt.maxWords !== 350} />
          <Confirm label={t("Delete draft")} title={t("Delete this prompt draft?")} description={t("This permanently removes the draft if it has no references.")} action={() => remove.mutateAsync()} disabled={busy} destructive />
        </>}
        {prompt.status === "Published" && <Confirm label={t("Archive prompt")} title={t("Archive this prompt?")} description={t("The original prompt and its history will be retained.")} action={() => update.mutateAsync("archive")} disabled={busy} destructive />}
        <Button type="button" variant="outline" disabled={dirty || busy} onClick={() => duplicate.mutate()}>{duplicate.isPending ? t("Duplicating…") : t("Duplicate as draft")}</Button>
      </div>
      <EditorFeedback error={duplicate.error} />
    </Panel>}
  </>;
}
