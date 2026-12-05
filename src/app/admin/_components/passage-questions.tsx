"use client";

import { useRef, useState, type ComponentProps } from "react";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useAdminAction, useAdminQuery, writeAdmin } from "../_lib/api";
import { questionLabels, questionTypes, type Page, type Passage, type Question, type QuestionType, type VocabularyWord } from "../_lib/contracts";
import { Confirm, dateLabel, Field, formData, intRange, nonblank, Pagination, Panel, Pending, Pill, QueryError, value } from "./ui";
import { EditorFeedback, SaveButton } from "./editor-ui";
import { SearchField, useListSearch } from "./content-list";
import { QuestionLessonPicker, SelectedLesson } from "./question-lesson";
import { WordDialog } from "./word-dialog";

export const passageResources = ["passages", "dashboard"];

export function QuestionCard({ passage, question, index, disabled, changed }: {
  passage: Passage; question: Question; index: number; disabled: boolean; changed: () => void;
}) {
  const path = `passages/${passage.id}/questions/${question.id}`;
  const remove = useAdminAction(() => writeAdmin("delete", path), passageResources, "Question deleted.", changed);
  const verified = question.answerKey?.isVerified;
  const details = [
    ["Answer", question.answerKey?.correctAnswer ?? "No answer key yet"],
    ["Accepted variants", question.answerKey?.acceptedVariants.join(", ")],
    ["Explanation", question.explanation], ["Evidence", question.evidenceSentence],
    ["Misleading sentence", question.misleadingSentence], ["Information not stated", question.unspecifiedPart],
  ];

  return <Panel id={`question-${question.id}`} className="scroll-mt-20 space-y-3">
    <div className="flex flex-wrap items-center justify-between gap-2"><Pill tone="brand">Question {index + 1} · {questionLabels[question.type]}</Pill>
      <Pill tone={verified ? "success" : "neutral"}>{verified ? `Verified · ${dateLabel(question.answerKey?.verifiedAt ?? null)}` : "Unverified"}</Pill>
    </div>
    <h3 className="text-lg font-semibold wrap-break-word whitespace-pre-wrap">{question.prompt}</h3>
    <dl className="grid gap-1 text-sm wrap-break-word">{details.map(([label, detail]) => detail && <div key={label}>
      <dt className="inline font-semibold">{label} </dt><dd className="inline">{detail}</dd>
    </div>)}</dl>
    {question.lessonId && <div className="flex flex-wrap items-center gap-2 text-sm"><span className="font-semibold">Linked lesson</span>
      <SelectedLesson id={question.lessonId} />
    </div>}
    {!!question.vocabularyIds?.length && <div className="flex flex-wrap items-center gap-2 text-sm"><span className="font-semibold">Linked vocabulary</span>
      {question.vocabularyIds.map((id) => <SelectedWord key={id} id={id} />)}
    </div>}
    {!passage.isReadOnly && <div className="flex flex-wrap gap-2">
      <QuestionDialog passage={passage} questionId={question.id} disabled={disabled || remove.isPending} changed={changed} />
      <Confirm label="Delete question" title="Delete this question?" description="This removes the question, answer key and explanation."
        action={() => remove.mutateAsync()} disabled={disabled || remove.isPending} destructive />
    </div>}
  </Panel>;
}

export function QuestionDialog({ passage, questionId, disabled, changed }: {
  passage: Passage; questionId?: string; disabled: boolean; changed: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const collection = `passages/${passage.id}/questions`;
  const path = questionId ? `${collection}/${questionId}` : collection;
  const formProps = {
    path, passage, onDirty: setDirty, onBusy: setBusy, close: dismiss,
    saved: () => { setOpen(false); setDirty(false); changed(); },
  };

  function dismiss() {
    if (busy || (dirty && !window.confirm("Discard the unsaved question changes?"))) return;
    setOpen(false);
  }

  return <Dialog open={open} onOpenChange={(next) => {
    if (next) { setDirty(false); setOpen(true); } else dismiss();
  }}>
    <DialogTrigger asChild><Button type="button" variant="outline" disabled={disabled}>{!questionId && <Plus aria-hidden />}{questionId ? "Edit question" : "Add question"}</Button></DialogTrigger>
    <DialogContent showCloseButton={!busy} className="max-h-[90dvh] overflow-auto rounded-card sm:max-w-2xl">
      <DialogHeader><DialogTitle>{questionId ? "Edit question" : "Add question"}</DialogTitle>
        <DialogDescription>Save the question, answer, explanation and review together. Incomplete questions can be saved as unverified drafts.</DialogDescription>
      </DialogHeader>
      {open && (questionId ? <EditQuestionForm {...formProps} /> : <QuestionForm {...formProps} />)}
    </DialogContent>
  </Dialog>;
}

function EditQuestionForm(props: Omit<ComponentProps<typeof QuestionForm>, "question">) {
  const query = useAdminQuery<Question>(props.path, undefined, true, { staleTime: 0 });
  if (!query.isFetchedAfterMount || !query.data) return query.isError ?
    <QueryError error={query.error} retry={() => void query.refetch()} /> : <Pending label="Loading saved question…" />;
  return <QuestionForm {...props} question={query.data} />;
}

function QuestionForm({ path, question, passage, onDirty, onBusy, close, saved }: {
  path: string; question?: Question; passage: Passage;
  onDirty: (dirty: boolean) => void; onBusy: (busy: boolean) => void; close: () => void; saved: () => void;
}) {
  const [type, setType] = useState<QuestionType>(question?.type ?? "TrueFalseNotGiven");
  const [answer, setAnswer] = useState(question?.answerKey?.correctAnswer ?? "");
  const [verified, setVerified] = useState(Boolean(question?.answerKey?.isVerified));
  const [vocabulary, setVocabulary] = useState(question?.vocabularyIds ?? []);
  const [lessonId, setLessonId] = useState(question?.lessonId ?? null);
  const [showSource, setShowSource] = useState(false);
  const [evidence, setEvidence] = useState(question?.evidenceSentence ?? "");
  const [selectionError, setSelectionError] = useState(false);
  const source = useRef<HTMLTextAreaElement>(null);
  const tfng = type === "TrueFalseNotGiven";
  const notGiven = tfng && answer.toLowerCase() === "not given";
  const save = useAdminAction((input: object) => writeAdmin(question ? "put" : "post", path, input), passageResources, "Question saved.", saved);
  const nextOrder = Math.min(intRange.max, (passage.questions.at(-1)?.sortOrder ?? 0) + 1);
  function changed() { onDirty(true); setVerified(false); }

  return <form className="space-y-4" onSubmit={(event) => {
    const data = formData(event);
    if (save.isPending) return;
    onBusy(true);
    void save.mutateAsync({
      ...(question ? {} : { type }),
      prompt: value(data, "prompt"), sortOrder: Number(data.get("sortOrder")),
      correctAnswer: answer.trim() || null,
      acceptedVariants: tfng || !answer.trim() ? [] : [...new Set(value(data, "acceptedVariants").split("\n").map((line) => line.trim()).filter(Boolean))],
      explanation: value(data, "explanation") || null, misleadingSentence: value(data, "misleadingSentence") || null,
      evidenceSentence: notGiven ? null : evidence.trim() || null,
      unspecifiedPart: notGiven ? value(data, "unspecifiedPart") || null : null,
      isVerified: verified, vocabularyIds: vocabulary, lessonId,
    }).catch(() => undefined).finally(() => onBusy(false));
  }}>
    <fieldset disabled={save.isPending} className="grid gap-3">
      {question ? <Pill tone="brand">{questionLabels[type]}</Pill> :
        <Field label="Question type" name="type" error={save.error}>{(props) => <select {...props} value={type} onChange={(event) => {
          setType(event.target.value as QuestionType); setAnswer(""); setLessonId(null); changed();
        }}>{questionTypes.map((option) => <option key={option} value={option}>{questionLabels[option]}</option>)}</select>}</Field>}
      <Field label="Question text" name="prompt" error={save.error}>{(props) => <textarea {...props} defaultValue={question?.prompt} rows={3} required onInput={nonblank} onChange={changed} />}</Field>
      <Field label="Sort order" name="sortOrder" error={save.error}>{(props) => <input {...props} {...intRange} type="number" defaultValue={question?.sortOrder ?? nextOrder} required onChange={changed} />}</Field>
      <Field label="Correct answer" name="correctAnswer" error={save.error}>{(props) => tfng ?
        <select {...props} value={answer} onChange={(event) => { setAnswer(event.target.value); changed(); }}>
          <option value="">No answer yet</option>
          {["True", "False", "Not Given"].map((item) => <option key={item} value={item}>{item}</option>)}
        </select> : <input {...props} value={answer} onChange={(event) => { setAnswer(event.target.value); changed(); }} />}</Field>
      {!tfng && <Field label="Accepted variants" name="acceptedVariants" error={save.error} hint="One accepted alternative per line.">
        {(props) => <textarea {...props} rows={3} defaultValue={question?.answerKey?.acceptedVariants.join("\n")} onChange={changed} />}
      </Field>}
      <Field label="Explanation" name="explanation" error={save.error}>{(props) => <textarea {...props} rows={3} defaultValue={question?.explanation ?? ""} onChange={changed} />}</Field>
      {notGiven ? <Field label="Information not stated" name="unspecifiedPart" error={save.error}>{(props) =>
        <textarea {...props} rows={2} defaultValue={question?.unspecifiedPart ?? ""} onChange={changed} />}</Field> : <>
        <Field label="Evidence sentence" name="evidenceSentence" error={save.error}>{(props) =>
          <textarea {...props} rows={2} value={evidence} onChange={(event) => { setEvidence(event.target.value); changed(); }} />}</Field>
        <Button type="button" variant="outline" className="w-fit" aria-expanded={showSource} onClick={() => { setShowSource(!showSource); setSelectionError(false); }}>{showSource ? "Hide passage text" : "Pick evidence from passage"}</Button>
        {showSource && <div className="space-y-2 rounded-xl border bg-passage p-3">
          <Field label="Select evidence in the saved text" name="passageSource">{(props) =>
            <textarea {...props} ref={source} rows={5} readOnly value={passage.body} />}</Field>
          <Button type="button" variant="outline" onClick={() => {
            const field = source.current;
            const selected = field?.value.slice(field.selectionStart, field.selectionEnd).trim();
            setSelectionError(!selected);
            if (selected) { setEvidence(selected); changed(); }
          }}>Use selection as evidence</Button>
          {selectionError && <p role="alert" className="text-sm text-destructive">Select text from the passage first.</p>}
        </div>}
      </>}
      <Field label="Misleading sentence (optional)" name="misleadingSentence" error={save.error}>{(props) =>
        <textarea {...props} rows={2} defaultValue={question?.misleadingSentence ?? ""} onChange={changed} />}</Field>
      <VocabularyPicker selected={vocabulary} onChange={(ids) => { setVocabulary(ids); changed(); }} />
      <QuestionLessonPicker key={type} questionType={type} selected={lessonId} onChange={(id) => { setLessonId(id); changed(); }} />
      <label className="flex items-start gap-2 text-sm font-medium"><input type="checkbox" className="mt-1 size-4 accent-primary" checked={verified}
        onChange={(event) => { onDirty(true); setVerified(event.target.checked); }} />I verified the answer and explanation for this question.</label>
    </fieldset>
    <EditorFeedback error={save.error} />
    <DialogFooter><Button type="button" variant="outline" onClick={close} disabled={save.isPending}>Cancel</Button>
      <SaveButton pending={save.isPending}>{question ? "Save question" : "Add question"}</SaveButton></DialogFooter>
  </form>;
}

function SelectedWord({ id, remove }: { id: string; remove?: () => void }) {
  const word = useAdminQuery<VocabularyWord>(`vocabulary/${id}`);
  const name = word.data?.word ?? (word.isPending ? "Loading word…" : id);
  return <div className="flex min-w-0 items-center gap-1 rounded-xl bg-primary-soft px-2 py-1 text-xs">
    <span className="wrap-break-word">{name}{word.data?.isActive === false && " (inactive)"}</span>
    {remove && <Button type="button" variant="ghost" size="icon" className="size-7 shrink-0" aria-label={`Remove ${name}`} onClick={remove}><X aria-hidden /></Button>}
  </div>;
}

function VocabularyPicker({ selected, onChange }: { selected: string[]; onChange: (ids: string[]) => void }) {
  const { input, search, setInput } = useListSearch();
  const [browse, setBrowse] = useState(false);
  const [position, setPosition] = useState({ search: "", page: 1 });
  const page = position.search === search ? position.page : 1;
  const words = useAdminQuery<Page<VocabularyWord>>("vocabulary", { page, pageSize: 5, search: search || undefined }, browse);
  return <div className="grid gap-3 rounded-xl border p-3">
    <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="text-sm font-semibold">Linked vocabulary</h3>
      <Button type="button" size="sm" variant="outline" aria-expanded={browse} onClick={() => setBrowse(!browse)}>{browse ? "Close catalog" : "Browse catalog"}</Button></div>
    {!!selected.length && <div className="flex flex-wrap gap-2">{selected.map((id) => <SelectedWord key={id} id={id} remove={() => onChange(selected.filter((item) => item !== id))} />)}</div>}
    {browse && <>
      <SearchField label="Search vocabulary" placeholder="Search by word…" value={input} onChange={(next) => { setInput(next); setPosition({ page: 1, search }); }} />
      <div><WordDialog initialWord={input.trim()} onCreated={(id) => onChange([...selected, id])} /></div>
      {words.isPending ? <p role="status" className="text-sm text-muted-foreground">Loading vocabulary…</p> : words.isError ?
        <><EditorFeedback error={words.error} /><Button type="button" variant="outline" onClick={() => void words.refetch()}>Retry vocabulary</Button></> : <>
          {words.data.items.map((word) => <Button key={word.id} type="button" variant="outline" disabled={selected.includes(word.id)} className="h-auto min-h-9 justify-start whitespace-normal" onClick={() => onChange([...selected, word.id])}>
            <Plus aria-hidden />{word.word}
          </Button>)}
          {!words.data.items.length && <p className="text-sm text-muted-foreground">No matching words.</p>}
          <Pagination result={words.data} setPage={(page) => setPosition({ page, search })} />
        </>}
    </>}
  </div>;
}
