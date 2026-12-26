"use client";

import { use, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useTranslate } from "@/i18n/language";
import { ContentPhoto } from "../../_components/content-photo";
import { Confirm, Empty, ErrorNotice, Field, Heading, Panel, Pending, QueryError, StatusPill, formData, value } from "../../_components/ui";
import { useAdminAction, useAdminQuery, writeAdmin } from "../../_lib/api";
import { isResourceId } from "../../_lib/contracts";
import { useUnsavedChanges } from "../../_lib/use-unsaved";
import { recordings, type Recording } from "../contracts";
import { Media, Transcript } from "../media";
import { Checklist, Gauge, parts, Progress } from "../progress";
import { Questions } from "../questions";

const base = "/admin/listening";
export default function Editor({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const t = useTranslate();
  const query = useAdminQuery<Recording>(`${recordings}/${id}`, undefined, isResourceId(id));
  if (id === "new") return <><Heading title={t("New recording")} back={{ href: base, label: "Listening" }} /><div className="grid items-start gap-5 xl:grid-cols-[13rem_minmax(0,1fr)]"><Progress step={0} /><Details /></div></>;
  if (!isResourceId(id)) return <Empty title={t("This item could not be found.")} />;
  if (query.isError) return <QueryError error={query.error} retry={() => void query.refetch()} />;
  if (!query.data) return <Pending />;
  return <Version key={id} item={query.data} />;
}

function Details({ item, locked }: { item?: Recording; locked?: boolean }) {
  const t = useTranslate();
  const router = useRouter();
  const [dirty, setDirty] = useState(false);
  useUnsavedChanges(dirty);
  const save = useAdminAction((body: object) => item
    ? writeAdmin<{ id: string } | void>("put", `${recordings}/${item.recordingVersionId}`, body)
    : writeAdmin<{ id: string }>("post", recordings, body),
    [recordings], "Recording saved.", result => {
      setDirty(false);
      if (result) router.replace(`${base}/${result.id}`);
    });
  return <Panel id="details">
    <form data-unsaved={dirty} onChange={() => setDirty(true)} onSubmit={event => {
      const data = formData(event);
      save.mutate({ title: value(data,"title"), part: Number(data.get("part")), context: value(data,"context") || null,
        sourceNote: value(data,"sourceNote"), usageBasis: value(data,"usageBasis") || null, coverImageId: item?.coverImageId ?? null });
    }}>
      <fieldset disabled={locked || save.isPending} className="grid gap-4">
        <legend className="mb-4 text-xl font-semibold">{t("Recording details")}</legend>
        <div className="grid gap-3 sm:grid-cols-1">
          <Field label="Title" name="title">{p => <input {...p} required pattern=".*\S.*" maxLength={200} defaultValue={item?.title} />}</Field>
          <fieldset><legend className="mb-2 text-sm font-semibold">{t("IELTS part")}</legend>
            <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">{parts.map((part,i) =>
              <label key={part} className="cursor-pointer rounded-xl border p-3 text-xs has-checked:border-primary has-checked:bg-primary-soft has-focus-visible:ring-2">
                <input className="sr-only" type="radio" name="part" value={i+1} defaultChecked={(item?.part ?? 1) === i+1}/>
                <b className="block text-sm">{t("Part {0}",i+1)}</b>{t(part)}
              </label>)}</div>
          </fieldset>
        </div>
        <Field label="Context" name="context">{p => <textarea {...p} maxLength={10000} defaultValue={item?.context ?? ""} />}</Field>
        <div className="grid gap-3 md:grid-cols-2">
          <Field label="Source note" name="sourceNote">{p => <textarea {...p} maxLength={2000} defaultValue={item?.sourceNote} />}</Field>
          <Field label="Usage rights" name="usageBasis">{p => <textarea {...p} maxLength={2000} defaultValue={item?.usageBasis ?? ""} />}</Field>
        </div>
        <ErrorNotice error={save.error} />
        {!locked && <Button className="w-fit" disabled={!!item && !dirty}>{t(item ? "Save changes" : "Create draft")}</Button>}
      </fieldset>
    </form>
  </Panel>;
}

function Version({ item }: { item: Recording }) {
  const t = useTranslate();
  const router = useRouter();
  const path = `${recordings}/${item.recordingVersionId}`;
  const clock = useRef(0);
  const [step, setStep] = useState(0);
  const [uncommitted, setUncommitted] = useState(false);
  const locked = item.status !== "Draft";
  function select(index: number) {
    if (index === 4) setUncommitted(!!document.querySelector('#admin-main [data-unsaved="true"]'));
    setStep(index);
    if (locked) document.getElementById(["details","audio","transcript","questions","review"][index])?.scrollIntoView({ block: "start" });
  }
  const revise = useAdminAction(() => writeAdmin<{ id: string }>("post", path + "/revisions"), [recordings],
    "Draft opened.", result => router.push(`${base}/${result.id}`));
  const review = useAdminAction(() => writeAdmin("put", path + "/review-confirmation", { confirmed: !item.finalReviewConfirmed }),
    [recordings], "Review updated.");
  const lifecycle = useAdminAction(async (action: string) => {
    if (action === "delete") await writeAdmin("delete", path);
    else await writeAdmin("post", path + "/" + action);
    return action;
  }, [recordings], "Recording status updated.", action => { if (action === "delete") router.replace(base); });
  const busy = lifecycle.isPending || review.isPending || revise.isPending;
  return <>
    <Heading title={item.title} description={t("Part {0}",item.part) + " · " + t(parts[item.part-1]) + " · " + t("Version {0}", item.version)}
      back={{ href: base, label: "All recordings" }} action={<div className="flex items-center gap-3"><StatusPill status={item.status} /><Gauge item={item} /></div>} />
    {locked && <Panel className="space-y-3"><p>{t("This version is read-only. Open a draft to edit it.")}</p>
      <Button disabled={busy} onClick={() => revise.mutate()}>{t("Open draft revision")}</Button><ErrorNotice error={revise.error} /></Panel>}
    <div className="grid items-start gap-5 xl:grid-cols-[13rem_minmax(0,1fr)]">
    <Progress item={item} step={step} select={select} />
    <div className="min-w-0 space-y-4">
    <div hidden={!locked && step !== 0} className="space-y-4">
    <Details item={item} locked={locked} />
    <ContentPhoto path={path} photo={item.coverImageId ? { id: item.coverImageId } : null} readOnly={locked} />
    </div>
    <div hidden={!locked && (step < 1 || step > 3 || (!item.audio && step !== 1))}><Media onTime={ms => { clock.current = ms; }} step={step} path={path} item={item} locked={locked} /></div>
    <div hidden={!locked && step !== 2}>
    <Transcript clock={clock} key={JSON.stringify(item.transcript)} path={path} item={item} locked={locked} />
    </div>
    <div hidden={!locked && step !== 3}><Questions path={path} item={item} locked={locked} /></div>
    <div hidden={!locked && step !== 4}>
    <Panel id="review" className="space-y-4">
      <h2 className="text-xl font-semibold">{t("Review & publish")}</h2>
      <Checklist item={item} select={select} />
      {!locked && <>
        {item.readiness.canPublish ? <p>{t("Ready to publish")}</p> :
          <ul className="grid gap-2 rounded-xl bg-warning-soft p-4 text-sm text-warning-soft-foreground">
            {item.readiness.issues.map(({ field, message }, i) => {
              const question = item.questions.find(q => q.answerSlotId === field.split(".")[1]);
              const anchor = question ? "q" + question.number : ["audio","transcript","questions"].includes(field) ? field : field === "finalReviewConfirmed" ? "review" : "details";
              return <li key={i}><a className="hover:underline" onClick={event => {
                event.preventDefault();
                select(question ? 3 : ["details","audio","transcript","questions","review"].indexOf(anchor));
                requestAnimationFrame(() => {
                  const target = document.getElementById(anchor);
                  if (target instanceof HTMLDetailsElement) target.open = true;
                  target?.scrollIntoView({ block: "center" });
                });
              }} href={"#" + anchor}>{question && t("Question {0}", question.number) + " · "}{t(message)}</a></li>;
            })}
          </ul>}
        {uncommitted && <p className="text-sm text-destructive" role="alert">{t("Save your edits before final review.")}</p>}
        <ErrorNotice error={review.error} />
        <div className="flex flex-wrap gap-3">
          <Button variant="outline" disabled={busy || uncommitted} onClick={() => review.mutate()}>{t(item.finalReviewConfirmed ? "Revoke review" : "Confirm final review")}</Button>
          <Confirm label="Publish" title="Publish this recording?" description="The current published version will be archived." disabled={busy || uncommitted || !item.readiness.canPublish} action={() => lifecycle.mutateAsync("publish")} />
          <Confirm destructive label="Delete draft" title="Delete this draft?" description={item.title} disabled={busy} action={() => lifecycle.mutateAsync("delete")} />
        </div>
      </>}
      {item.status === "Published" && <Confirm label="Archive" title="Archive this recording?" description={item.title} disabled={busy} action={() => lifecycle.mutateAsync("archive")} />}
      {item.status === "Archived" && <StatusPill status={item.status} />}
    </Panel>
    </div></div></div>
  </>;
}
