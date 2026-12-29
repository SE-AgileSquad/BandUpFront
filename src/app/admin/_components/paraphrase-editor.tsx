"use client";

import { useTranslate } from "@/i18n/language";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAdminAction, useAdminQuery, writeAdmin } from "../_lib/api";
import { isResourceId, type LessonSummary, type Page, type ParaphraseExercise, type ParaphraseInput, type Passage, type PassageSummary } from "../_lib/contracts";
import { useUnsavedChanges } from "../_lib/use-unsaved";
import { SearchField, useListSearch } from "./content-list";
import { EditorFeedback, SaveButton } from "./editor-ui";
import { Confirm, dateLabel, Empty, Field, formData, Heading, nonblank, Pagination, Panel, Pending, Pill, QueryError, value } from "./ui";

const collection = "paraphrase-exercises";
const back = { href: "/admin/paraphrase", label: "Paraphrase exercises" };
const fields = [
  ["sourceSentence", "Source sentence", 1000], ["equivalentSentence", "Correct paraphrase", 1000],
  ["distractorOne", "Distractor one", 1000], ["distractorTwo", "Distractor two", 1000],
  ["exerciseExplanation", "Explanation", 4000],
] as const;

export function ParaphraseEditor({ id }: { id: string }) {
  const t = useTranslate();
  const valid = isResourceId(id);
  const exercise = useAdminQuery<ParaphraseExercise>(`${collection}/${id}`, undefined, valid);
  if (id === "new") return <ExerciseForm />;
  if (!valid) return <><Heading title={t("Exercise unavailable")} back={back} /><Empty title={t("Exercise not found")} /></>;
  if (exercise.isError || !exercise.data) return <><Heading title={t("Paraphrase exercise")} back={back} />{exercise.isError ?
    <QueryError error={exercise.error} retry={() => void exercise.refetch()} /> : <Pending label={t("Loading exercise…")} />}</>;
  return <ExerciseForm key={id} exercise={exercise.data} />;
}

function ExerciseForm({ exercise }: { exercise?: ParaphraseExercise }) {
  const t = useTranslate();
  const router = useRouter();
  const path = `${collection}/${exercise?.id}`;
  const [dirty, setDirty] = useState(false);
  const [questionId, setQuestion] = useState(exercise?.questionId ?? null);
  const [lessonId, setLesson] = useState(exercise?.lessonId ?? null);
  const approved = exercise?.status === "Approved";
  const save = useAdminAction(async (input: ParaphraseInput) =>
    exercise ? writeAdmin("put", path, input) : writeAdmin<{ id: string }>("post", collection, input),
    [collection], "Exercise saved.", (created) => {
      setDirty(false);
      if (created) router.replace(`${back.href}/${created.id}`);
    });
  const approve = useAdminAction(() => writeAdmin("post", `${path}/approve`, { reviewConfirmed: true }), [collection], "Exercise approved.");
  const withdraw = useAdminAction(() => writeAdmin("post", `${path}/withdraw`), [collection], "Exercise withdrawn.");
  useUnsavedChanges(dirty);

  return <>
    <Heading title={exercise ? t("Paraphrase exercise") : t("New paraphrase exercise")} back={back} art="paraphrase"
      action={exercise && <Pill tone={exercise.isTrainerEligible ? "success" : "neutral"}>{exercise.trainerWithdrawnAt ? t("Withdrawn") : exercise.status}</Pill>} />
    {approved ? <Panel className="space-y-4">
      {fields.map(([name, label]) => <div key={name}><h2 className="text-sm font-semibold">{label}</h2>
        <p className="mt-1 whitespace-pre-wrap wrap-break-word text-sm text-muted-foreground">{exercise[name] ?? "—"}</p></div>)}
      {exercise.questionId && <p className="wrap-break-word text-sm">{t("Linked question ·")} {exercise.questionId}</p>}
      {exercise.lessonId && <p className="wrap-break-word text-sm">{t("Linked lesson ·")} {exercise.lessonId}</p>}
    </Panel> : <Panel>
      <form className="grid gap-4" onSubmit={(event) => {
        const data = formData(event);
        if (save.isPending || approve.isPending) return;
        save.mutate({
          sourceSentence: value(data, "sourceSentence"), equivalentSentence: value(data, "equivalentSentence"),
          distractorOne: value(data, "distractorOne"), distractorTwo: value(data, "distractorTwo"),
          exerciseExplanation: value(data, "exerciseExplanation"), questionId, lessonId,
        });
      }}>
        <fieldset className="grid gap-3" disabled={save.isPending || approve.isPending}>
          {fields.map(([name, label, max]) => <Field key={name} name={name} label={label} error={save.error}>{(props) =>
            <textarea dir="ltr" lang="en" {...props} defaultValue={exercise?.[name] ?? ""} rows={3} maxLength={max} required onInput={nonblank} onChange={() => setDirty(true)} />}</Field>)}
          <ContentLinkPicker kind="passages" selected={questionId} onChange={(id) => { setQuestion(id); setDirty(true); }} />
          <ContentLinkPicker kind="lessons" selected={lessonId} onChange={(id) => { setLesson(id); setDirty(true); }} />
        </fieldset>
        <EditorFeedback error={save.error} fields={fields.map(([name]) => name)}>
          <SaveButton pending={save.isPending} disabled={approve.isPending || Boolean(exercise && !dirty)}>{t("Save draft")}</SaveButton>
        </EditorFeedback>
      </form>
    </Panel>}
    {exercise && <Panel className="space-y-3">
      <h2 className="text-lg font-semibold">{t("Trainer publication")}</h2>
      {exercise.trainerApprovedAt && <p className="wrap-break-word text-sm text-muted-foreground">{t("Approved")} {dateLabel(exercise.trainerApprovedAt)} · {exercise.trainerApprovedBy}</p>}
      {exercise.trainerWithdrawnAt && <p className="wrap-break-word text-sm text-muted-foreground">{t("Withdrawn")} {dateLabel(exercise.trainerWithdrawnAt)} · {exercise.trainerWithdrawnBy}</p>}
      {approved && <p className="text-sm text-muted-foreground">{exercise.isTrainerEligible ? t("Available to the Trainer.") : t("Currently unavailable to the Trainer.")}</p>}
      {!approved && <Confirm label={t("Approve exercise")} title={t("Approve this exercise for the Trainer?")}
        description={t("Confirm that the paraphrase preserves the original meaning and that each distractor is distinct. Linked content must be published.")}
        disabled={dirty || save.isPending || approve.isPending} action={() => approve.mutateAsync()} />}
      {exercise.trainerApprovedAt && !exercise.trainerWithdrawnAt && <Confirm label={t("Withdraw exercise")} title={t("Withdraw from the Trainer?")}
        description={t("Withdrawal is permanent for this exercise. Existing Reading Review records retain it.")}
        disabled={withdraw.isPending} destructive action={() => withdraw.mutateAsync()} />}
    </Panel>}
  </>;
}

function ContentLinkPicker({ kind, selected, onChange }: { kind: "lessons" | "passages"; selected: string | null; onChange: (id: string | null) => void }) {
  const t = useTranslate();
  const [browse, setBrowse] = useState(false);
  const [passageId, selectPassage] = useState<string | null>(null);
  const [position, setPosition] = useState({ search: "", page: 1 });
  const { input, search, setInput } = useListSearch();
  const page = position.search === search ? position.page : 1;
  const items = useAdminQuery<Page<PassageSummary | LessonSummary>>(kind, { search: search || undefined, page, pageSize: 5 }, browse);
  const passage = useAdminQuery<Passage>(`passages/${passageId}`, undefined, browse && Boolean(passageId));
  const isLesson = kind === "lessons";
  const label = isLesson ? t("Linked lesson") : t("Linked Reading question");
  const question = passage.data?.questions.find((item) => item.id === selected);
  const selectedLabel = (isLesson ? items.data?.items.find((item) => item.id === selected)?.title : question?.prompt) ?? selected;
  return <div className="grid gap-3 rounded-xl border p-3">
    <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="text-sm font-semibold">{label} {t("(optional)")}</h3>
      <div className="flex flex-wrap gap-2">
        {selected && <button className="rounded px-2 py-1 text-sm text-destructive hover:bg-destructive-bg focus-visible:ring-2 focus-visible:ring-ring" type="button" onClick={() => onChange(null)}>{t("Clear selection")}</button>}
        <button className="rounded px-2 py-1 text-sm text-accent-foreground hover:bg-primary-soft focus-visible:ring-2 focus-visible:ring-ring" type="button" aria-expanded={browse} onClick={() => setBrowse(!browse)}>{browse ? t("Close picker") : t("Choose")}</button>
      </div>
    </div>
    {selectedLabel && <p className="text-sm wrap-break-word">{selectedLabel}</p>}
    {browse && <>
      <SearchField label={isLesson ? t("Search lessons") : t("Search passages")} placeholder={t("Search by title…")} value={input} onChange={(next) => {
        setInput(next); setPosition({ page: 1, search }); selectPassage(null);
      }} />
      {items.isPending ? <p role="status" className="text-sm text-muted-foreground">{t("Loading content…")}</p> : items.isError ?
        <QueryError error={items.error} retry={() => void items.refetch()} /> : <>
          <ul className="divide-y rounded-xl border">{items.data.items.map((item) => <li key={item.id}>
            <button type="button" className="w-full px-3 py-2 text-start text-sm wrap-break-word hover:bg-primary-soft focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
              onClick={() => isLesson ? onChange(item.id) : selectPassage(item.id)}>{item.title} · {item.status}</button>
          </li>)}</ul>
          {!items.data.items.length && <p className="text-sm text-muted-foreground">{t("No matching content.")}</p>}
          <Pagination result={items.data} setPage={(page) => setPosition({ page, search })} />
        </>}
      {passageId && (passage.isPending ? <p role="status" className="text-sm text-muted-foreground">{t("Loading questions…")}</p> : passage.isError ?
        <QueryError error={passage.error} retry={() => void passage.refetch()} /> :
        <div className="space-y-1 rounded-xl bg-muted p-2"><p className="p-1 text-sm font-medium">{passage.data.title}</p>
          {passage.data.questions.map((item) => <button key={item.id} type="button" className="block w-full rounded-lg bg-card p-2 text-start text-sm wrap-break-word hover:bg-primary-soft focus-visible:ring-2 focus-visible:ring-ring"
            onClick={() => onChange(item.id)}>{item.prompt}</button>)}
          {!passage.data.questions.length && <p className="p-1 text-sm text-muted-foreground">{t("No questions in this passage.")}</p>}
        </div>)}
    </>}
  </div>;
}
