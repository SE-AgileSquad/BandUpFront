"use client";

import { useTranslate } from "@/i18n/language";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { BookOpen, PenLine } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { activityKey, useAdminQuery, type AdminActionEntry } from "../_lib/api";
import type { Page, PassageSummary, PromptSummary } from "../_lib/contracts";
import { Pending, Pill, QueryError } from "./ui";

const dateTime = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" });

export function RecentContent({ limit }: { limit: number }) {
  const t = useTranslate();
  const passages = useAdminQuery<Page<PassageSummary>>("passages", { page: 1, pageSize: limit });
  const prompts = useAdminQuery<Page<PromptSummary>>("writing-prompts", { page: 1, pageSize: limit });
  const items = [
    ...(passages.data?.items ?? []).map((item) => ({ ...item, href: `/admin/passages/${item.id}`, type: "Reading", Icon: BookOpen })),
    ...(prompts.data?.items ?? []).map((item) => ({ ...item, href: `/admin/prompts/${item.id}`, type: "Writing", Icon: PenLine })),
  ].filter((item) => item.updatedAt).sort((a, b) => Date.parse(b.updatedAt!) - Date.parse(a.updatedAt!)).slice(0, limit);
  const error = passages.error ?? prompts.error;

  return <div className="space-y-3">
    {error && <QueryError error={error} retry={() => {
      if (passages.isError) void passages.refetch();
      if (prompts.isError) void prompts.refetch();
    }} />}
    {items.length > 0 && <ul className="divide-y">
      {items.map(({ title, status, href, type, Icon, updatedAt }) => <li key={href} className="flex items-start gap-3 py-3">
        <div className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary-soft text-accent-foreground"><Icon className="size-4" aria-hidden /></div>
        <div className="min-w-0 flex-1">
          <Link className="text-sm font-semibold wrap-break-word hover:underline" href={href}>{title}</Link>
          <p className="mt-1 text-xs text-muted-foreground">{type} {t("· Updated")} <time dateTime={updatedAt!}>{dateTime.format(new Date(updatedAt!))}</time></p>
        </div>
        <Pill tone={status === "Published" ? "success" : status === "Draft" ? "warning" : "neutral"}>{status}</Pill>
      </li>)}
    </ul>}
    {(passages.isPending || prompts.isPending) && <Pending label={t("Loading recent updates…")} />}
    {!items.length && !error && !passages.isPending && !prompts.isPending && <p className="text-sm text-muted-foreground">{t("No dated content updates yet.")}</p>}
  </div>;
}

export function SessionActions() {
  const t = useTranslate();
  const { user } = useAuth();
  const actions = useQuery<AdminActionEntry[]>({
    queryKey: activityKey(user?.id),
    queryFn: () => [],
    enabled: false,
    gcTime: Infinity,
  });
  if (!actions.data?.length) return <p className="text-sm text-muted-foreground">{t("No completed admin actions in this session.")}</p>;
  return <ul className="divide-y">
    {actions.data.map((event) => <li key={event.id} className="flex flex-wrap justify-between gap-2 py-3 text-sm">
      <span className="font-medium">{event.message}</span>
      <time className="text-muted-foreground" dateTime={event.createdAt}>{dateTime.format(new Date(event.createdAt))}</time>
    </li>)}
  </ul>;
}

export function ActivityLink() {
  const t = useTranslate();
  return <Button asChild variant="outline"><Link href="/admin/activity">{t("View activity")}</Link></Button>;
}
