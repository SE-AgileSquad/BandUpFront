"use client";

import { useState } from "react";
import Link from "next/link";
import { Headphones, Mic, MessagesSquare, Presentation, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePersian, useTranslate } from "@/i18n/language";
import { SearchField, useListSearch } from "../_components/content-list";
import { Empty, Field, Filters, Heading, Pagination, Panel, Pending, Pill, QueryError, StatusPill } from "../_components/ui";
import { useAdminQuery } from "../_lib/api";
import { statuses, type Page } from "../_lib/contracts";
import { useContentPhoto } from "../_components/content-photo";
import { Gauge, parts, timeLabel } from "./progress";
import { recordings, type Recording, type Summary } from "./contracts";

export default function ListeningPage() {
  const t = useTranslate();
  const locale = usePersian() ? "fa-IR" : "en-US";
  const { input, search, setInput } = useListSearch();
  const [status, setStatus] = useState("");
  const [part, setPart] = useState("");
  const [page, setPage] = useState(1);
  const filters = { page: 1, pageSize: 1, part: part || undefined, search: search || undefined };
  const all = useAdminQuery<Page<Summary>>(recordings, filters);
  const draft = useAdminQuery<Page<Summary>>(recordings, { ...filters, status: "Draft" });
  const published = useAdminQuery<Page<Summary>>(recordings, { ...filters, status: "Published" });
  const archived = useAdminQuery<Page<Summary>>(recordings, { ...filters, status: "Archived" });
  const totals = [all, published, draft, archived];
  const query = useAdminQuery<Page<Summary>>(recordings, {
    page, pageSize: 4, status: status || undefined, part: part || undefined, search: search || undefined,
  });
  const create = <Button asChild><Link href="/admin/listening/new"><Plus />{t("New recording")}</Link></Button>;
  return <>
    <Heading title={t("Listening")} description={t("Manage audio, transcripts and listening questions.")} action={create} />
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {["Recordings","Published","Draft","Archived"].map((label,i) => <button key={label} aria-pressed={status === (i ? label : "")}
        onClick={() => { setPage(1); setStatus(i ? label : ""); }}
        className="min-w-0 rounded-card border bg-card p-4 text-start shadow-sm transition hover:border-primary aria-pressed:border-primary/60">
        <span className="text-sm text-muted-foreground">{t(label)}</span>
        <strong className="mt-1 block text-2xl">{totals[i].data?.totalCount.toLocaleString(locale) ?? "—"}</strong>
      </button>)}
    </div>
    <Panel className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-[1fr_10rem]">
        <SearchField label={t("Search recordings")} placeholder={t("Search by title")} value={input} onChange={v => { setInput(v.slice(0,200)); setPage(1); }} />
        <Field name="part" label={t("Part")}>{props => <select {...props} value={part} onChange={e => { setPart(e.target.value); setPage(1); }}>
          <option value="">{t("All parts")}</option>
          {[1,2,3,4].map(n => <option key={n} value={n}>{n.toLocaleString(locale)}</option>)}
        </select>}</Field>
      </div>
      <Filters label={t("Status")} value={status} choices={[{ value: "", label: "All" }, ...statuses.map(value => ({ value, label: value }))]} onChange={v => { setStatus(v); setPage(1); }} />
    </Panel>
    {query.isError ? <QueryError error={query.error} retry={() => void query.refetch()} /> : !query.data ? <Pending /> :
      !query.data.totalCount ? <Empty title={t("No recordings found")} description={t("Try another search or filter.")} /> : <>
        {query.data.items.map(item => <RecordingCard key={item.recordingVersionId} item={item} />)}
        <Pagination result={query.data} setPage={setPage} />
      </>}
  </>;
}

function RecordingCard({ item }: { item: Summary }) {
  const t = useTranslate();
  const locale = usePersian() ? "fa-IR" : "en-US";
  const path = recordings + "/" + item.recordingVersionId;
  const { data } = useAdminQuery<Recording>(path);
  const { image, preview } = useContentPhoto(path, data?.coverImageId);
  const Icon = [Headphones, Mic, MessagesSquare, Presentation][item.part-1] ?? Headphones;
  return <Panel className="grid grid-cols-[auto_1fr] items-center gap-4 sm:grid-cols-[auto_minmax(0,1fr)_auto]">
    <div className="relative grid h-20 w-20 place-items-center overflow-hidden rounded-2xl bg-linear-to-br from-primary-soft via-muted to-primary/20 text-accent-foreground sm:h-24 sm:w-28 lg:w-36">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {image.data ? <img ref={preview} alt="" className="absolute inset-0 size-full object-cover" /> : <Icon className="size-10 -rotate-12 drop-shadow-sm" />}
      {item.durationMs != null && <span className="absolute end-1 bottom-1 rounded-full bg-black/70 px-2 text-xs text-white" dir="ltr">{timeLabel(item.durationMs)}</span>}
    </div>
    <div className="min-w-0 space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-lg font-semibold wrap-anywhere" dir="auto">{item.title}</h2>
        {data?.readiness.canPublish && item.status === "Draft" ? <Pill tone="brand">{t("Ready to publish")}</Pill> : <StatusPill status={item.status} />}
      </div>
      <p className="text-sm text-muted-foreground">{t("Part {0}", item.part)} · {t(parts[item.part-1])} · {item.questionCount === 1 ? t("1 question") : t("{0} questions", item.questionCount)}</p>
      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        {data && <Pill tone="brand">{t("{0} of 10 verified", data.questions.filter(q => q.isVerified).length)}</Pill>}
        <span>{t("Version {0}", item.version)} · {new Date(item.updatedAt).toLocaleDateString(locale)}</span>
      </div>
    </div>
    <div className="col-span-full flex items-center justify-between gap-2 sm:col-span-1 sm:flex-col">
      {data && <Gauge item={data} compact />}
      <Button variant="outline" asChild><Link href={`/admin/listening/${item.recordingVersionId}`}>{t(item.status === "Draft" ? "Edit draft" : "View details")}</Link></Button>
    </div>
  </Panel>;
}
