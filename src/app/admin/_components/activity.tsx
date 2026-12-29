"use client";

import { useState } from "react";
import { usePersian, useTranslate } from "@/i18n/language";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { BookOpen, Headphones, PenLine } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { activityKey, useAdminQuery, type AdminActionEntry } from "../_lib/api";
import type { Page, PassageSummary, PromptSummary } from "../_lib/contracts";
import { recordings, type Summary } from "../listening/contracts";
import { Pending, Pill, QueryError } from "./ui";

const useDateTime = () => new Intl.DateTimeFormat(usePersian() ? "fa-IR" : "en-US", { dateStyle: "medium", timeStyle: "short" });

export function RecentContent({ limit }: { limit: number }) {
  const t = useTranslate();
  const dateTime = useDateTime();
  const passages = useAdminQuery<Page<PassageSummary>>("passages", { page: 1, pageSize: limit });
  const prompts = useAdminQuery<Page<PromptSummary>>("writing-prompts", { page: 1, pageSize: limit });
  const listening = useAdminQuery<Page<Summary>>(recordings, { page: 1, pageSize: limit });
  const items = [
    ...(listening.data?.items ?? []).map(item => ({ ...item, href: "/admin/listening/" + item.recordingVersionId, type: "Listening", Icon: Headphones })),
    ...(passages.data?.items ?? []).map((item) => ({ ...item, href: `/admin/passages/${item.id}`, type: "Reading", Icon: BookOpen })),
    ...(prompts.data?.items ?? []).map((item) => ({ ...item, href: `/admin/prompts/${item.id}`, type: "Writing", Icon: PenLine })),
  ].filter((item) => item.updatedAt).sort((a, b) => Date.parse(b.updatedAt!) - Date.parse(a.updatedAt!)).slice(0, limit);
  const error = passages.error ?? prompts.error ?? listening.error;

  return <div className="space-y-3">
    {error && <QueryError error={error} retry={() => {
      if (passages.isError) void passages.refetch();
      if (listening.isError) void listening.refetch();
      if (prompts.isError) void prompts.refetch();
    }} />}
    {items.length > 0 && <ul className="divide-y">
      {items.map(({ title, status, href, type, Icon, updatedAt }) => <li key={href} className="flex items-start gap-3 py-3">
        <div className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary-soft text-accent-foreground"><Icon className="size-4" aria-hidden /></div>
        <div className="min-w-0 flex-1">
          <Link className="text-sm font-semibold wrap-break-word hover:underline" href={href}>{title}</Link>
          <p className="mt-1 text-xs text-muted-foreground">{t(type)} {t("· Updated")} <time dateTime={updatedAt!}>{dateTime.format(new Date(updatedAt!))}</time></p>
        </div>
        <Pill tone={status === "Published" ? "success" : status === "Draft" ? "warning" : "neutral"}>{t(status)}</Pill>
      </li>)}
    </ul>}
    {(passages.isPending || prompts.isPending || listening.isPending) && <Pending label={t("Loading recent updates…")} />}
    {!items.length && !error && !passages.isPending && !prompts.isPending && !listening.isPending && <p className="text-sm text-muted-foreground">{t("No dated content updates yet.")}</p>}
  </div>;
}

export function SessionActions() {
  const t = useTranslate();
  const dateTime = useDateTime();
  const [target, setTarget] = useState("");
  const [search, setSearch] = useState("");
  const { user } = useAuth();
  const actions = useQuery<AdminActionEntry[]>({
    queryKey: activityKey(user?.id),
    queryFn: () => [],
    enabled: false,
    gcTime: Infinity,
  });
  if (!actions.data?.length) return <p className="text-sm text-muted-foreground">{t("No completed admin actions in this session.")}</p>;
  const targets = Array.from(new Set(actions.data.map(a => a.target).filter(Boolean)));
  const selected = targets.includes(target) ? target : "";
  const visible = actions.data.filter(a => (!selected || a.target === selected) &&
    [t(a.message), a.target, a.resource].join(" ").toLowerCase().includes(search.trim().toLowerCase()));
  return <>
    <div className="grid gap-2 sm:grid-cols-2">
      <input type="search" className="min-w-0 rounded-xl border bg-background p-3 text-sm" aria-label={t("Search actions")} placeholder={t("Search actions")} value={search} onChange={e => setSearch(e.target.value)} />
      <select className="min-w-0 rounded-xl border bg-background p-3 text-sm" aria-label={t("Affected user")} value={selected} onChange={e => setTarget(e.target.value)}>
        <option value="">{t("All actions")}</option>
        {targets.map(email => <option key={email} value={email}>{email}</option>)}
      </select>
    </div>
    {!visible.length && <p role="status">{t("Try another search or filter.")}</p>}
    <ul className="divide-y">
    {visible.map((event) => <li key={event.id} className="flex flex-wrap justify-between gap-2 py-3 text-sm">
      <span className="font-medium">{t(event.message)}{event.target && <bdi className="block break-all text-xs text-muted-foreground">{event.target}</bdi>}</span>
      <time className="text-muted-foreground" dateTime={event.createdAt}>{dateTime.format(new Date(event.createdAt))}</time>
    </li>)}
  </ul></>;
}

export function ActivityLink() {
  const t = useTranslate();
  return <Button asChild variant="outline"><Link href="/admin/activity">{t("View activity")}</Link></Button>;
}
