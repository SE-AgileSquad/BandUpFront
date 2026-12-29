"use client";

import { useTranslate } from "@/i18n/language";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Activity, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { api } from "@/lib/axios";
import { cn } from "@/lib/utils";
import { useAdminQuery } from "../_lib/api";
import type { Dashboard, Page } from "../_lib/contracts";
import { Panel, Pending, Pill, QueryError } from "./ui";

type Probe = { at: number; status: string; checks: Record<string, string>; duration: number | null };
type HealthResponse = { status: string; checks: Record<string, string> };
const probeLimit = 12;

export function ContentMetrics() {
  const t = useTranslate();
  const dashboard = useAdminQuery<Dashboard>("dashboard");
  const drafts = useAdminQuery<Page<unknown>>("writing-prompts", { page: 1, pageSize: 1, status: "Draft" });
  const published = useAdminQuery<Page<unknown>>("writing-prompts", { page: 1, pageSize: 1, status: "Published" });

  const error = dashboard.error ?? drafts.error ?? published.error;
  return <Panel className="space-y-4">
    <div><h2 className="text-xl font-semibold">{t("Content by status")}</h2><p className="text-sm text-muted-foreground">{t("Current published content and drafts across Reading and Writing.")}</p></div>
    {error ? <QueryError error={error} retry={() => {
      if (dashboard.isError) void dashboard.refetch();
      if (drafts.isError) void drafts.refetch();
      if (published.isError) void published.refetch();
    }} /> : !dashboard.data || !drafts.data || !published.data ? <Pending label={t("Loading content counts…")} /> :
      <ContentStatusChart groups={[
        { name: "Reading passages", published: dashboard.data.publishedPassages, draft: dashboard.data.draftPassages },
        { name: "Writing prompts", published: published.data.totalCount, draft: drafts.data.totalCount },
      ]} />}
  </Panel>;
}

function ContentStatusChart({ groups }: { groups: { name: string; published: number; draft: number }[] }) {
  const t = useTranslate();
  const max = Math.max(1, ...groups.map((group) => group.published + group.draft));
  return <div className="space-y-4">
    {groups.map((group) => <div key={group.name} className="space-y-2">
      <h3 className="text-sm font-semibold">{group.name}</h3>
      <div className="flex h-3 overflow-hidden rounded-full bg-muted" aria-hidden>
        <span className="bg-[#7656f3]" style={{ width: `${group.published / max * 100}%` }} />
        <span className="bg-warning" style={{ width: `${group.draft / max * 100}%` }} />
      </div>
      <p className="text-xs text-muted-foreground"><span className="font-semibold text-foreground">{group.published.toLocaleString("en-US")}</span> {t("published ·")} <span className="font-semibold text-foreground">{group.draft.toLocaleString("en-US")}</span> {t("drafts")}</p>
    </div>)}
  </div>;
}

export function SystemMonitoring() {
  const t = useTranslate();
  const { user } = useAuth();
  const client = useQueryClient();
  const historyKey = ["admin-probes", user?.id] as const;
  const history = useQuery<Probe[]>({ queryKey: historyKey, queryFn: () => [], enabled: false, gcTime: Infinity });
  const query = useQuery({
    queryKey: ["admin-readiness", user?.id],
    enabled: Boolean(user),
    refetchInterval: 30000,
    refetchOnWindowFocus: true,
    retry: false,
    queryFn: async ({ signal }) => {
      const start = performance.now();
      let sample: Probe;
      try {
        const { data } = await api.get<HealthResponse>("/ready", {
          signal, timeout: 10000, validateStatus: (status) => status === 200 || status === 503,
        });
        if (!data || typeof data.status !== "string" || !data.checks || typeof data.checks !== "object") {
          throw new Error("The server did not return a readiness report.");
        }
        sample = { at: Date.now(), status: data.status, checks: data.checks, duration: Math.round(performance.now() - start) };
      } catch (error) {
        if (signal.aborted) throw error;
        sample = { at: Date.now(), status: "Unavailable", checks: {}, duration: null };
      }
      if (!signal.aborted) client.setQueryData<Probe[]>(historyKey, (previous = []) => [...previous, sample].slice(-probeLimit));
      return sample;
    },
  });
  const samples = history.data ?? [];
  const current = query.data;
  const maxDuration = Math.max(1, ...samples.map((sample) => sample.duration ?? 0));
  const time = (at: number) => new Date(at).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", second: "2-digit" });

  return <div className="grid items-start gap-4 xl:grid-cols-2">
    <Panel className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div><h2 className="flex items-center gap-2 text-xl font-semibold"><Activity aria-hidden className="size-5 text-accent-foreground" />{t("Service readiness")}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{t("Refreshes every 30 seconds while this page is active.")}</p></div>
        <Button type="button" variant="outline" size="sm" onClick={() => void query.refetch()} disabled={query.isFetching}><RefreshCw aria-hidden />{t("Refresh")}</Button>
      </div>
      {current ? <>
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-primary-soft p-3 text-sm">
          <span>{t("Last check ·")} {time(current.at)}</span><ReadinessStatus status={current.status} />
        </div>
        {Object.keys(current.checks).length > 0 ? <dl className="divide-y">
          {Object.entries(current.checks).map(([name, status]) => <div key={name} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
            <dt className="font-medium">{name.replace(/[-_]/g, " ")}</dt><dd><ReadinessStatus status={status} /></dd>
          </div>)}
        </dl> : <p className="text-sm text-muted-foreground">{t("No dependency report was returned.")}</p>}
      </> : <Pending label={t("Checking service readiness…")} />}
    </Panel>
    <Panel className="space-y-4">
      <div><h2 className="text-xl font-semibold">{t("Readiness response time")}</h2><p className="text-sm text-muted-foreground">{t("Measured from this browser, including network time.")}</p></div>
      {samples.length ? <>
        <div className="flex h-23 items-end gap-1 rounded-xl border bg-muted/40 p-3 sm:gap-2" aria-hidden>
          {samples.map((sample) => <div key={sample.at} title={sample.duration == null ? t("Unavailable") : t("{0} ms", sample.duration)}
            className={cn("min-w-0 flex-1 rounded-t-sm", sample.status === "Healthy" ? "bg-[#7656f3]" : "bg-warning")}
            style={{ height: Math.max(5, (sample.duration ?? 0) / maxDuration * 100) + "%" }} />)}
        </div>
        <details className="rounded-xl border p-3" open>
          <summary className="cursor-pointer text-sm font-semibold">{t("System check log")}</summary>
          <ul className="mt-2 max-h-56 divide-y overflow-auto">
            {[...samples].reverse().map((sample) => <li key={sample.at} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
              <time dateTime={new Date(sample.at).toISOString()} className="text-muted-foreground">{time(sample.at)}</time>
              <ReadinessStatus status={sample.status} />
              <span className="tabular-nums">{sample.duration == null ? "—" : t("{0} ms", sample.duration)}</span>
            </li>)}
          </ul>
        </details>
      </> : <p className="text-sm text-muted-foreground">{t("Waiting for the first check.")}</p>}
    </Panel>
  </div>;
}

function ReadinessStatus({ status }: { status: string }) {
  return <Pill tone={status === "Healthy" ? "success" : "warning"}>{status}</Pill>;
}
