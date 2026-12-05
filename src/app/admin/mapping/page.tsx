"use client";

import { useState } from "react";
import Link from "next/link";
import { Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAdminAction, useAdminQuery, writeAdmin } from "../_lib/api";
import { questionLabels, type Mapping, type QuestionType } from "../_lib/contracts";
import { Empty, ErrorNotice, Field, Heading, Panel, Pending, Pill, QueryError } from "../_components/ui";
import { useUnsavedChanges } from "../_lib/use-unsaved";

export default function MappingPage() {
  const query = useAdminQuery<Mapping[]>("lesson-mappings");
  return <>
    <Heading title="Lesson mapping" description="Recommend lessons by Reading question type or by the learner’s specific answer pattern." art="mapping" />
    {query.isPending ? <Pending label="Loading lesson mappings…" /> : query.isError ?
      <QueryError error={query.error} retry={() => void query.refetch()} /> :
      query.data.length ? <MappingForm rows={query.data} /> :
        <Empty title="No question types available" />}
  </>;
}

function MappingForm({ rows }: { rows: Mapping[] }) {
  const [changes, setChanges] = useState<Partial<Record<QuestionType, string>>>({});
  const [patternChanges, setPatternChanges] = useState<Record<string, string>>({});
  const save = useAdminAction(
    (input: object) => writeAdmin("put", "lesson-mappings", input),
    ["lesson-mappings"], "Lesson mappings saved.", () => { setChanges({}); setPatternChanges({}); },
  );

  const selected = (row: Mapping) => changes[row.questionType] ?? row.selectedLesson?.id ?? "";
  const defaultsChanged = rows.some((row) => selected(row) !== (row.selectedLesson?.id ?? ""));
  const hasUnavailable = defaultsChanged && rows.some((row) => selected(row) && !row.options.some((option) => option.id === selected(row)));
  const patterns = rows.flatMap((row) => (row.supportedErrorPatterns ?? []).map((errorPattern) => {
    const key = `${row.questionType}:${errorPattern}`;
    const current = row.patternMappings?.find((mapping) => mapping.errorPattern === errorPattern);
    const chosen = patternChanges[key] ?? current?.selectedLesson?.id ?? "";
    return { row, errorPattern, key, current, chosen };
  }));
  const changedPatterns = patterns.filter(({ chosen, current }) => chosen !== (current?.selectedLesson?.id ?? ""));
  const dirty = defaultsChanged || changedPatterns.length > 0;
  useUnsavedChanges(dirty);

  return <form className="space-y-5" onSubmit={(event) => {
    event.preventDefault();
    if (dirty && !hasUnavailable && !save.isPending) {
      save.mutate({
        ...(defaultsChanged ? { mappings: rows.map((row) => ({ questionType: row.questionType, lessonId: selected(row) || null })) } : {}),
        ...(changedPatterns.length ? { patternMappings: changedPatterns.map(({ row, errorPattern, chosen }) => ({
          questionType: row.questionType, errorPattern, lessonId: chosen || null,
        })) } : {}),
      });
    }
  }}>
    <div className="flex items-start gap-3 rounded-frame border border-primary/30 bg-primary-soft p-4 text-sm">
      <Info aria-hidden className="mt-0.5 size-5 shrink-0 text-primary" />
      <p>Only published lessons matching the question type are eligible. Choose <strong>No default lesson</strong> to clear a recommendation.</p>
    </div>
    {rows.map((row, index) => {
      const chosen = selected(row);
      const current = row.selectedLesson;
      const unavailable = Boolean(current && !row.isEnabled);
      return <Panel key={row.questionType} className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-semibold">{questionLabels[row.questionType]}</h2>
          <Pill tone={row.isEnabled ? "success" : "neutral"}>{row.isEnabled ? "Mapping enabled" : "Mapping disabled"}</Pill>
        </div>
        <Field name={`mappings[${index}].lessonId`} label="Default suggested lesson" error={save.error}>
          {(props) => <select {...props} value={chosen} disabled={save.isPending} onChange={(event) => {
            save.reset();
            setChanges((previous) => ({ ...previous, [row.questionType]: event.target.value }));
          }}>
            <option value="">No default lesson</option>
            {unavailable && current && <option value={current.id} disabled>{current.title} ({current.status})</option>}
            {row.options.map((option) => <option key={option.id} value={option.id}>{option.title}</option>)}
          </select>}
        </Field>
        {!row.options.length && <p className="text-sm text-muted-foreground">No published lessons match this question type.</p>}
        {current && <Link className="inline-block text-sm font-medium text-accent-foreground underline" href={`/admin/lessons/${current.id}`}>View saved lesson</Link>}
        {patterns.some((pattern) => pattern.row === row) && <details className="rounded-xl border p-3">
          <summary className="cursor-pointer text-sm font-semibold">Specific answer patterns</summary>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {patterns.filter((pattern) => pattern.row === row).map((pattern) => {
              const { chosen, current, key, errorPattern } = pattern;
              const unavailableLesson = current?.isEnabled === false ? current.selectedLesson : null;
              return <Field key={key} name={`patternMappings[${changedPatterns.indexOf(pattern)}].lessonId`} label={patternLabel(errorPattern)} error={save.error}>
                {(props) => <select {...props} value={chosen} disabled={save.isPending} onChange={(event) => {
                  save.reset();
                  setPatternChanges((previous) => ({ ...previous, [key]: event.target.value }));
                }}>
                  <option value="">Use the question type default</option>
                  {unavailableLesson && <option value={unavailableLesson.id} disabled>{unavailableLesson.title} ({unavailableLesson.status})</option>}
                  {row.options.map((option) => <option key={option.id} value={option.id}>{option.title}</option>)}
                </select>}
              </Field>;
            })}
          </div>
        </details>}
      </Panel>;
    })}
    {dirty && hasUnavailable && <p role="status" className="rounded-xl bg-warning-soft p-3 text-sm text-warning-soft-foreground">Replace or clear the unavailable lesson to save your changes.</p>}
    <ErrorNotice error={save.error} />
    <Button type="submit" className="h-11 w-full rounded-xl bg-[#6341e8] sm:w-auto" disabled={!dirty || hasUnavailable || save.isPending}>{save.isPending ? "Saving…" : "Save lesson mappings"}</Button>
  </form>;
}

function patternLabel(pattern: string) {
  const answers: Record<string, string> = { True: "True", False: "False", NotGiven: "Not Given" };
  if (pattern === "InvalidTfngAnswer") return "Invalid True / False / Not Given answer";
  if (pattern === "IncorrectCompletion") return "Incorrect sentence completion";
  const [expected, chosen] = pattern.split("As");
  return answers[expected] && answers[chosen] ? `Chose ${answers[chosen]} instead of ${answers[expected]}` : pattern;
}
