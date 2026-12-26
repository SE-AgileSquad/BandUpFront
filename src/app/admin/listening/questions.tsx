"use client";

import { useState } from "react";
import { useTranslate } from "@/i18n/language";
import { Button } from "@/components/ui/button";
import { Confirm, ErrorNotice, Field, Panel, Pill, formData, value } from "../_components/ui";
import { useAdminAction, writeAdmin } from "../_lib/api";
import { useUnsavedChanges } from "../_lib/use-unsaved";
import { recordings, type Question } from "./contracts";
import { timeLabel } from "./progress";
import type { EditorProps } from "./media";

export function Questions(props: EditorProps) {
  const t = useTranslate();
  const questions = props.item.questions;
  const next = Array.from({ length: 10 }, (_, i) => i+1).find(n => !questions.some(q => q.number === n));
  return <Panel id="questions" className="space-y-4">
    <h2 className="text-xl font-semibold">{t("Questions")} · {questions.length}/10</h2>
    {questions.map(q => <QuestionEditor key={JSON.stringify(q)} {...props} question={q} number={q.number} />)}
    {!props.locked && next && <QuestionEditor key={"new" + next + "-" + questions.length} {...props} number={next} />}
  </Panel>;
}

function QuestionEditor({ item, path, locked, question: q, number }: EditorProps & { question?: Question; number: number }) {
  const t = useTranslate();
  const [type, setType] = useState(q?.type ?? "SingleChoice");
  const [optionError, setOptionError] = useState(false);
  const [dirty, setDirty] = useState(false);
  useUnsavedChanges(dirty && !locked);
  const url = path + "/questions" + (q ? "/" + q.answerSlotId : "");
  const save = useAdminAction((body: object) => writeAdmin(q ? "put" : "post", url, body), [recordings], "Question saved.", () => setDirty(false));
  const verify = useAdminAction(() => writeAdmin("put", url + "/verification", { isVerified: !q?.isVerified }), [recordings], "Verification updated.");
  const remove = useAdminAction(() => writeAdmin("delete", url), [recordings], "Question deleted.");
  const busy = save.isPending || verify.isPending || remove.isPending;
  const choice = type === "SingleChoice";
  const duration = item.audio?.durationMs || 900000;
  function submit(event: React.FormEvent<HTMLFormElement>) {
    const data = formData(event);
    const options = [0,1,2,3].map(i => ({ id: q?.options[i]?.id ?? crypto.randomUUID(), text: value(data,"option" + i) }));
    const numeric = (name: string) => Number(data.get(name));
    if (choice && !options[numeric("correct")]?.text) {
      setOptionError(true);
      return;
    }
    setOptionError(false);
    save.mutate({
      number: numeric("number"), type, prompt: value(data,"prompt"), explanation: value(data,"explanation"),
      evidence: { startMs: numeric("startMs"), endMs: numeric("endMs") },
      ...(choice ? { options: options.filter(o => o.text), correctOptionId: options[numeric("correct")]?.id } :
        { wordLimit: { maxWords: numeric("maxWords"), maxNumbers: numeric("maxNumbers") },
          acceptedAnswers: value(data,"answers").split("\n").map(a => a.trim()).filter(Boolean) }),
    });
  }
  return <details id={"q" + number} className="rounded-2xl border p-4 open:border-primary/60 open:bg-primary-soft/20">
    <summary className="cursor-pointer font-semibold wrap-anywhere">
      {q ? t("Question {0}", number) : t("Add question")} {q && <>
        <Pill tone="brand">{t(q.type === "SingleChoice" ? "Single choice" : "Sentence completion")}</Pill>{" "}
        <Pill tone={q.isVerified ? "success" : "warning"}>{t(q.isVerified ? "Verified" : "Unverified")}</Pill>
        <span className="mt-1 block truncate text-sm font-normal text-muted-foreground" dir="auto">{q.prompt}</span>
        <span className="mt-2 flex flex-wrap items-center gap-3 text-xs font-normal">
          <span className="min-w-0 wrap-anywhere">{t("Answer")} · {q.options.find(o => o.id === q.correctOptionId)?.text ?? q.acceptedAnswers.join(" / ")}</span>
          <Pill>{t("Evidence")} · <bdi dir="ltr">{timeLabel(q.evidence.startMs)} – {timeLabel(q.evidence.endMs)}</bdi></Pill>
        </span>
      </>}
    </summary>
    <form data-unsaved={dirty} className="mt-4" onSubmit={submit} onChange={() => setDirty(true)}>
      <fieldset disabled={busy || locked} className="grid gap-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Question number" name="number">{p => <select {...p} defaultValue={number}>
            {Array.from({ length: 10 }, (_, i) => i+1).filter(n => n === number || !item.questions.some(other => other.number === n)).map(n => <option key={n}>{n}</option>)}
          </select>}</Field>
          <Field label="Question type" name="type">{p => <select {...p} value={type} onChange={e => setType(e.target.value as Question["type"])}>
            <option value="SingleChoice">{t("Single choice")}</option><option value="SentenceCompletion">{t("Sentence completion")}</option>
          </select>}</Field>
        </div>
        <Field label="Question text" name="prompt" hint={!choice && t("Include exactly one ___ blank.")}>{p =>
          <textarea {...p} dir="auto" required maxLength={10000} defaultValue={q?.prompt} />}</Field>
        <fieldset hidden={!choice} disabled={!choice} className="space-y-3">
          <p className="text-sm">{t("Enter three or four options and mark the correct one.")}</p>
          {[0,1,2,3].map(i => <div key={i} className="flex items-center gap-3">
            <input type="radio" name="correct" required={choice} value={i} aria-label={t("Correct option {0}", i+1)}
              defaultChecked={!!q?.correctOptionId && q.correctOptionId === q.options[i]?.id} />
            <div className="flex-1"><Field label={t("Option {0}", i+1)} name={"option" + i}>{p =>
              <input {...p} dir="auto" required={choice && i < 3} maxLength={2000} defaultValue={q?.options[i]?.text} />}</Field></div>
          </div>)}
        </fieldset>
        <fieldset hidden={choice} disabled={choice} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Maximum words" name="maxWords">{p => <input {...p} type="number" min={0} max={3} required={!choice} defaultValue={q?.wordLimit?.maxWords ?? 1} />}</Field>
            <Field label="Maximum numbers" name="maxNumbers">{p => <input {...p} type="number" min={0} max={1} required={!choice} defaultValue={q?.wordLimit?.maxNumbers ?? 0} />}</Field>
          </div>
          <Field label="Accepted answers (one per line)" name="answers">{p => <textarea {...p} required={!choice} defaultValue={q?.acceptedAnswers.join("\n")} />}</Field>
        </fieldset>
        <Field label="Explanation" name="explanation">{p => <textarea {...p} dir="auto" maxLength={10000} defaultValue={q?.explanation} />}</Field>
        <p className="text-sm text-muted-foreground">{t("Audio evidence must overlap a transcript segment.")}</p>
        <div className="grid grid-cols-2 gap-3">
          {(["startMs","endMs"] as const).map(key => <Field key={key} label={key === "startMs" ? "Start (ms)" : "End (ms)"} name={key}>{p =>
            <input {...p} type="number" required min={0} max={duration} defaultValue={q?.evidence[key] ?? 0} />}</Field>)}
        </div>
        {optionError && choice && <p role="alert">{t("Select one correct option belonging to this question.")}</p>}
        <ErrorNotice error={save.error ?? verify.error} />
        {!locked && <div className="flex flex-wrap gap-2">
          <Button type="submit" disabled={!dirty}>{t("Save question")}</Button>
          {q && <>
            <Button type="button" variant="outline" disabled={dirty} onClick={() => verify.mutate()}>{t(q.isVerified ? "Revoke verification" : "Verify answer")}</Button>
            <Confirm destructive label="Delete question" title="Delete this question?" description={q.prompt} action={() => remove.mutateAsync()} />
          </>}
        </div>}
      </fieldset>
    </form>
  </details>;
}
