"use client";

import { use, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useTranslate } from "@/i18n/language";
import { ContentPhoto } from "../../_components/content-photo";
import { Confirm, Empty, ErrorNotice, Field, Heading, Panel, Pending, QueryError, SectionLinks, StatusPill, formData, value } from "../../_components/ui";
import { useAdminAction, useAdminQuery, writeAdmin } from "../../_lib/api";
import { isResourceId } from "../../_lib/contracts";
import { useUnsavedChanges } from "../../_lib/use-unsaved";
import { recordings, type Recording } from "../contracts";
import { Media, Transcript } from "../media";
import { Questions } from "../questions";

const base = "/admin/listening";
export default function Editor({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const t = useTranslate();
  const query = useAdminQuery<Recording>(`${recordings}/${id}`, undefined, isResourceId(id));
  if (id === "new") return <><Heading title={t("New recording")} back={{ href: base, label: "Listening" }} /><Details /></>;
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
    <form onChange={() => setDirty(true)} onSubmit={event => {
      const data = formData(event);
      save.mutate({ title: value(data,"title"), part: Number(data.get("part")), context: value(data,"context") || null,
        sourceNote: value(data,"sourceNote"), usageBasis: value(data,"usageBasis") || null, coverImageId: item?.coverImageId ?? null });
    }}>
      <fieldset disabled={locked || save.isPending} className="grid gap-4">
        <legend className="mb-4 text-xl font-semibold">{t("Recording details")}</legend>
        <div className="grid gap-3 sm:grid-cols-[1fr_8rem]">
          <Field label="Title" name="title">{p => <input {...p} required pattern=".*\S.*" maxLength={200} defaultValue={item?.title} />}</Field>
          <Field label="Part" name="part">{p => <select {...p} defaultValue={item?.part ?? 1}>{[1,2,3,4].map(n => <option key={n}>{n}</option>)}</select>}</Field>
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
  const locked = item.status !== "Draft";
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
    <Heading title={item.title} description={t("Version {0}", item.version)} back={{ href: base, label: "Listening" }} action={<StatusPill status={item.status} />} />
    <SectionLinks sections={[["details","Recording details"],["audio","Audio"],["transcript","Transcript"],["questions","Questions"],["review","Review"]]} />
    {locked && <Panel className="space-y-3"><p>{t("This version is read-only. Open a draft to edit it.")}</p>
      <Button disabled={busy} onClick={() => revise.mutate()}>{t("Open draft revision")}</Button><ErrorNotice error={revise.error} /></Panel>}
    <Details item={item} locked={locked} />
    <ContentPhoto path={path} photo={item.coverImageId ? { id: item.coverImageId } : null} readOnly={locked} />
    <Media path={path} item={item} locked={locked} />
    <Transcript key={JSON.stringify(item.transcript)} path={path} item={item} locked={locked} />
    <Questions path={path} item={item} locked={locked} />
    <Panel id="review" className="space-y-4">
      <h2 className="text-xl font-semibold">{t("Review")}</h2>
      {!locked && <>
        {item.readiness.canPublish ? <p>{t("Ready to publish")}</p> :
          <ul className="grid gap-2 rounded-xl bg-warning-soft p-4 text-sm text-warning-soft-foreground">
            {item.readiness.issues.map(({ field, message }, i) => {
              const question = item.questions.find(q => q.answerSlotId === field.split(".")[1]);
              const anchor = question ? "q" + question.number : ["audio","transcript","questions"].includes(field) ? field : field === "finalReviewConfirmed" ? "review" : "details";
              return <li key={i}><a className="hover:underline" href={"#" + anchor}>{question && t("Question {0}", question.number) + " · "}{t(message)}</a></li>;
            })}
          </ul>}
        <ErrorNotice error={review.error} />
        <div className="flex flex-wrap gap-3">
          <Button variant="outline" disabled={busy} onClick={() => review.mutate()}>{t(item.finalReviewConfirmed ? "Revoke review" : "Confirm final review")}</Button>
          <Confirm label="Publish" title="Publish this recording?" description="The current published version will be archived." disabled={busy || !item.readiness.canPublish} action={() => lifecycle.mutateAsync("publish")} />
          <Confirm destructive label="Delete draft" title="Delete this draft?" description={item.title} disabled={busy} action={() => lifecycle.mutateAsync("delete")} />
        </div>
      </>}
      {item.status === "Published" && <Confirm label="Archive" title="Archive this recording?" description={item.title} disabled={busy} action={() => lifecycle.mutateAsync("archive")} />}
      {item.status === "Archived" && <StatusPill status={item.status} />}
    </Panel>
  </>;
}
