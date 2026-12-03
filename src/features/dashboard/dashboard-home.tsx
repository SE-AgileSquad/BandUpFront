"use client";

import Link from "next/link";
import { ArrowRight, BookOpenCheck, Clock3, PenLine, RefreshCw, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DASHBOARD_ROUTES } from "@/constants/routes";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";
import { ApiError } from "@/types/api";
import { getBrowserTimeZone, useDashboardQueries } from "./queries";
import type { DashboardActionKind } from "./types";

const questionLabels = {
  TrueFalseNotGiven: "True / False / Not Given",
  SentenceCompletion: "Sentence Completion",
} as const;

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function actionHref(kind: DashboardActionKind, resourceId?: string) {
  if (kind === "StartReading" && resourceId) return `${DASHBOARD_ROUTES.READING}/${encodeURIComponent(resourceId)}/test`;
  if (kind === "StartLesson") return DASHBOARD_ROUTES.LESSONS;
  if (kind === "ReviewVocabulary") return DASHBOARD_ROUTES.WORD_CARDS;
  if (kind === "ReviewReadingResult") return DASHBOARD_ROUTES.MISTAKES;
  return DASHBOARD_ROUTES.READING;
}

function WidgetError({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  const traceId = error instanceof ApiError && typeof error.details === "object" && error.details
    ? (error.details as { traceId?: string }).traceId
    : undefined;
  return (
    <div className="flex min-h-28 flex-col items-start justify-center gap-3 rounded-frame border border-destructive/30 bg-destructive-bg p-5">
      <p className="font-semibold text-destructive">This section could not be loaded.</p>
      {traceId && <p className="text-xs text-muted-foreground">Reference: {traceId}</p>}
      <Button variant="outline" size="sm" onClick={onRetry}><RefreshCw />Retry</Button>
    </div>
  );
}

function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn("min-h-28 animate-pulse rounded-frame bg-muted", className)} />;
}

function AccuracyRing({ value, label }: { value: number | null; label: string }) {
  const progress = Math.max(0, Math.min(100, value ?? 0));
  return (
    <div className="flex min-w-0 flex-1 flex-col items-center gap-2 rounded-[22px] border border-white/15 bg-white/7 p-4 lg:items-start lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0">
      <div
        className="grid size-16 place-items-center rounded-full lg:hidden"
        style={{ background: `conic-gradient(#a78bfa ${progress}%, rgba(255,255,255,.18) 0)` }}
      >
        <div className="grid size-12 place-items-center rounded-full bg-[#18102f] text-sm font-semibold text-white">
          {value === null ? "—" : `${value}%`}
        </div>
      </div>
      <div className="hidden w-full items-center gap-6 lg:flex">
        <div className="w-64 shrink-0">
          <p className="text-sm font-medium text-foreground">{label}</p>
          {value !== null && value < 70 && <span className="mt-1 inline-flex rounded-pill bg-warning-soft px-2 py-0.5 text-[11px] font-medium text-warning-soft-foreground">Needs practice</span>}
        </div>
        <div className="h-2 flex-1 overflow-hidden rounded-pill bg-muted"><div className="h-full rounded-pill bg-primary" style={{ width: `${progress}%` }} /></div>
        <p className="w-12 text-right text-sm font-semibold">{value === null ? "—" : `${value}%`}</p>
      </div>
      <p className="text-center text-[11px] leading-4 text-violet-200 lg:hidden">{label}</p>
    </div>
  );
}

function formatDuration(seconds: number) {
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours}h ${rest}m` : `${hours}h`;
}

export function DashboardHome() {
  const { user } = useAuth();
  const timeZone = getBrowserTimeZone();
  const queries = useDashboardQueries(user?.id ?? "", timeZone);
  const summary = queries.summary.data;
  const learnerName = summary?.learner.displayName ?? user?.displayName ?? "Learner";
  const firstAction = summary?.nextActions[0];
  const accuracy = queries.accuracy.data?.readingAccuracy;
  const latestReading = queries.latestReading.data?.latestReading;
  const latestWriting = queries.latestWriting.data?.latestWriting;
  const trend = queries.trend.data?.readingTrend;
  const reviews = queries.reviews.data?.reviews;
  const dueCount = summary?.capabilities.reviewHistory && reviews?.state === "Ready"
    ? reviews.data?.dueCount ?? 0
    : queries.dueReviews.data?.totalCount ?? 0;
  const study = queries.studyTime.data?.studyTime;

  if (queries.summary.isPending) return <div className="grid gap-5"><Skeleton className="h-20" /><Skeleton className="h-36" /><Skeleton className="h-52" /></div>;
  if (queries.summary.isError) return <WidgetError error={queries.summary.error} onRetry={() => void queries.summary.refetch()} />;

  return (
    <div className="-mx-4 -my-5 min-h-[calc(100vh-124px)] overflow-hidden bg-linear-to-b from-[#1a0f45] via-[#0e0826] via-55% to-[#07041a] px-6 py-8 text-white lg:mx-0 lg:my-0 lg:min-h-0 lg:bg-none lg:p-0 lg:text-foreground">
      <section className="relative mx-auto flex max-w-7xl flex-col gap-5">
        <div aria-hidden className="pointer-events-none absolute -top-32 left-1/2 size-72 rounded-full bg-violet-600/30 blur-3xl lg:hidden" />
        <header className="relative flex items-center justify-between lg:block">
          <div>
            <p className="text-[11px] font-medium text-violet-200 lg:hidden">Welcome back</p>
            <h1 className="text-4xl leading-tight font-bold lg:text-[28px] lg:text-foreground">Hi, {learnerName.split(" ")[0]}</h1>
          </div>
          <div className="grid size-11 place-items-center rounded-full bg-linear-to-r from-violet-400 to-violet-600 text-sm font-medium lg:hidden">{initials(learnerName)}</div>
        </header>

        <div className="grid grid-cols-2 gap-3 lg:hidden">
          <div className="rounded-[22px] border border-white/15 bg-white/7 p-4"><p className="text-4xl font-bold">{latestReading?.state === "Ready" ? `${latestReading.data?.rawScore} / ${latestReading.data?.totalQuestions}` : "—"}</p><p className="mt-1 text-[13px] text-violet-200">Last test</p></div>
          <div className="rounded-[22px] border border-white/15 bg-white/7 p-4"><p className="text-4xl font-bold">{summary?.writingCredits.balance ?? 0}</p><p className="mt-1 text-[13px] text-violet-200">credits</p></div>
        </div>

        {firstAction && (
          <div className="rounded-[22px] border border-white/15 bg-white/7 p-5 lg:flex lg:items-center lg:justify-between lg:rounded-frame lg:border-border lg:bg-card lg:p-6">
            <div>
              <p className="text-[11px] font-medium text-violet-200 lg:text-muted-foreground">Continue</p>
              <h2 className="mt-2 text-lg font-semibold lg:text-foreground">{firstAction.title}</h2>
            </div>
            <Button asChild className="mt-4 rounded-pill bg-white px-5 text-[#2a1f5c] hover:bg-white/90 lg:mt-0 lg:bg-primary lg:text-primary-foreground">
              <Link href={actionHref(firstAction.kind, firstAction.resourceId)}>Continue <ArrowRight /></Link>
            </Button>
          </div>
        )}

        <section>
          <h2 className="mb-4 text-sm font-medium lg:text-lg lg:font-semibold">Accuracy by question type</h2>
          {queries.accuracy.isPending ? <Skeleton className="h-40" /> : queries.accuracy.isError ? <WidgetError error={queries.accuracy.error} onRetry={() => void queries.accuracy.refetch()} /> : accuracy?.state === "Ready" ? (
            <div className="flex gap-3 lg:flex-col lg:gap-5 lg:rounded-frame lg:border lg:border-border lg:bg-card lg:p-6">
              {accuracy.data?.byQuestionType.map((item) => <AccuracyRing key={item.questionType} value={item.accuracyPercent} label={questionLabels[item.questionType]} />)}
            </div>
          ) : <div className="rounded-frame border border-white/15 bg-white/7 p-6 text-sm text-violet-200 lg:border-border lg:bg-card lg:text-muted-foreground">Complete a Reading test to see your accuracy.</div>}
        </section>

        <div className="hidden gap-5 lg:grid lg:grid-cols-2 xl:grid-cols-3">
          <article className="flex min-h-48 flex-col rounded-frame border border-border bg-card p-6">
            <p className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">Last test</p>
            {queries.latestReading.isError ? <WidgetError error={queries.latestReading.error} onRetry={() => void queries.latestReading.refetch()} /> : latestReading?.state === "Ready" ? <><p className="mt-2 text-3xl font-bold">{latestReading.data?.rawScore} / {latestReading.data?.totalQuestions}</p><p className="mt-1 text-sm text-muted-foreground">{latestReading.data?.estimatedBand == null ? "No band estimate" : `Estimated band ${latestReading.data.estimatedBand}`}</p><Button asChild variant="outline" className="mt-auto self-start"><Link href={`${DASHBOARD_ROUTES.READING}/${latestReading.data?.passageId}/review/${latestReading.data?.attemptId}`}>Review</Link></Button></> : <p className="mt-4 text-sm text-muted-foreground">No completed test yet.</p>}
          </article>

          <article className="flex min-h-48 flex-col rounded-frame border border-border bg-card p-6">
            <BookOpenCheck className="size-5 text-primary" /><h2 className="mt-3 text-lg font-semibold">Lessons completed</h2><p className="mt-2 text-3xl font-bold">{summary?.completedLessons ?? 0}</p>
            {summary?.suggestedLesson && <><p className="mt-2 text-sm text-muted-foreground">Suggested: {summary.suggestedLesson.title}</p><Button asChild variant="outline" className="mt-auto self-start"><Link href={DASHBOARD_ROUTES.LESSONS}>Continue</Link></Button></>}
          </article>

          <article className="flex min-h-48 flex-col rounded-frame border border-border bg-card p-6">
            <PenLine className="size-5 text-primary" /><h2 className="mt-3 text-lg font-semibold">Writing</h2><p className="mt-2 text-3xl font-bold">{summary?.writingCredits.balance ?? 0} credits</p>
            {latestWriting?.state === "Ready" && <p className="mt-2 text-sm text-muted-foreground">Latest: {latestWriting.data?.latestSubmission.status}</p>}
            <Button asChild variant="outline" className="mt-auto self-start"><Link href={DASHBOARD_ROUTES.WRITING}>Write an essay</Link></Button>
          </article>

          <article className="flex min-h-44 flex-col rounded-frame border border-border bg-card p-6">
            <Sparkles className="size-5 text-primary" /><h2 className="mt-3 text-lg font-semibold">Due today</h2>
            {queries.dueReviews.isError && !summary?.capabilities.reviewHistory ? <WidgetError error={queries.dueReviews.error} onRetry={() => void queries.dueReviews.refetch()} /> : <p className="mt-2 text-3xl font-bold">{dueCount}</p>}
            <Button asChild variant="outline" className="mt-auto self-start"><Link href={DASHBOARD_ROUTES.WORD_CARDS}>Start review</Link></Button>
          </article>

          <article className="flex min-h-44 flex-col rounded-frame border border-border bg-card p-6">
            <Clock3 className="size-5 text-primary" /><h2 className="mt-3 text-lg font-semibold">Study time this week</h2>
            {queries.studyTime.isError ? <WidgetError error={queries.studyTime.error} onRetry={() => void queries.studyTime.refetch()} /> : <p className="mt-2 text-3xl font-bold">{study?.state === "Ready" ? formatDuration(study.data?.totalSeconds ?? 0) : "0 min"}</p>}
          </article>

          <article className="flex min-h-44 flex-col rounded-frame border border-border bg-card p-6">
            <h2 className="text-lg font-semibold">Reading trend</h2>
            {queries.trend.isError ? <WidgetError error={queries.trend.error} onRetry={() => void queries.trend.refetch()} /> : trend?.state === "Ready" ? <><p className="mt-3 text-3xl font-bold">{trend.data?.latestEstimatedBand}</p><p className="text-sm text-muted-foreground">Latest estimated Reading band</p><div className="mt-auto flex h-10 items-end gap-2">{trend.data?.points.map((point) => <span key={point.weekStart} title={point.weekStart} className="flex-1 rounded-t bg-primary/70" style={{ height: point.estimatedBand == null ? 3 : `${Math.max(14, point.estimatedBand * 5)}px` }} />)}</div></> : <p className="mt-4 text-sm text-muted-foreground">Your Reading trend will appear after a scored test.</p>}
          </article>
        </div>
      </section>
    </div>
  );
}
