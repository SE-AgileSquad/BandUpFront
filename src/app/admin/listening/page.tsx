"use client";

import { useState } from "react";
import Link from "next/link";
import { Headphones, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePersian, useTranslate } from "@/i18n/language";
import { SearchField, useListSearch } from "../_components/content-list";
import { Empty, Field, Filters, Heading, Pagination, Panel, Pending, QueryError, StatusPill } from "../_components/ui";
import { useAdminQuery } from "../_lib/api";
import { statuses, type Page } from "../_lib/contracts";
import { recordings, type Summary } from "./contracts";

export default function ListeningPage() {
  const t = useTranslate();
  const locale = usePersian() ? "fa-IR" : "en-US";
  const { input, search, setInput } = useListSearch();
  const [status, setStatus] = useState("");
  const [part, setPart] = useState("");
  const [page, setPage] = useState(1);
  const query = useAdminQuery<Page<Summary>>(recordings, {
    page, pageSize: 6, status: status || undefined, part: part || undefined, search: search || undefined,
  });
  const create = <Button asChild><Link href="/admin/listening/new"><Plus />{t("New recording")}</Link></Button>;
  return <>
    <Heading title={t("Listening")} description={t("Manage audio, transcripts and listening questions.")} action={create} />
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
        {query.data.items.map(item => <Panel key={item.recordingVersionId} className="flex flex-wrap items-center gap-4">
          <div className="grid size-14 place-items-center rounded-2xl bg-primary-soft text-accent-foreground"><Headphones /></div>
          <div className="min-w-0 flex-1 basis-52 space-y-2">
            <div className="flex flex-wrap items-center gap-2"><StatusPill status={item.status} /><span className="text-xs text-muted-foreground">{t("Version {0}", item.version)}</span></div>
            <h2 className="text-lg font-semibold wrap-anywhere" dir="auto">{item.title}</h2>
            <p className="text-sm text-muted-foreground">{t("Part {0}", item.part)} · {t("{0} questions", item.questionCount)} · {item.durationMs ? t("{0} seconds", Math.round(item.durationMs / 1000)) : t("No audio")} · {new Date(item.updatedAt).toLocaleDateString(locale)}</p>
          </div>
          <Button variant="outline" asChild><Link href={`/admin/listening/${item.recordingVersionId}`}>{t(item.status === "Draft" ? "Edit draft" : "View details")}</Link></Button>
        </Panel>)}
        <Pagination result={query.data} setPage={setPage} />
      </>}
  </>;
}
