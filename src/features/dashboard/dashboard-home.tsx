"use client";

import { usePersian, useTranslate } from "@/i18n/language";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowRight, BookOpenCheck, BrainCircuit, Clock3, FileText, Languages,
  PenLine, RefreshCw, Sparkles, Target, TrendingUp, TriangleAlert,
} from "lucide-react";
import { ProfilePhoto } from "@/components/dashboard/profile-photo";
import { Button } from "@/components/ui/button";
import { DASHBOARD_ROUTES } from "@/constants/routes";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";
import { ApiError } from "@/types/api";
import { dashboardApi } from "./api";
import { getBrowserTimeZone, useDashboardQueries } from "./queries";
import type { DashboardActionKind, DashboardSummary, ReadingAccuracyResponse } from "./types";

const questionLabels = {
  TrueFalseNotGiven: "True / False / Not Given",
  SentenceCompletion: "Sentence Completion",
} as const;

const actionLabels: Record<DashboardActionKind, string> = {
  StartLesson: "Open lesson",
  StartReading: "Start test",
  ResumeReading: "Resume test",
  ReviewReadingResult: "Review result",
  ReviewVocabulary: "Review words",
  ReviewParaphrases: "Review paraphrases",
  PracticeMistakes: "Practice mistakes",
};

function staticActionHref(kind: DashboardActionKind, resourceId?: string) {
  if (kind === "StartReading" && resourceId) return `${DASHBOARD_ROUTES.READING}/${encodeURIComponent(resourceId)}/test`;
  if (kind === "StartLesson") return DASHBOARD_ROUTES.LESSONS;
  if (kind === "ReviewVocabulary") return DASHBOARD_ROUTES.WORD_CARDS;
  if (kind === "ReviewParaphrases") return DASHBOARD_ROUTES.PARAPHRASE;
  if (kind === "PracticeMistakes") return DASHBOARD_ROUTES.MISTAKES;
  return null;
}

function WidgetError({ error, onRetry, compact = false }: { error: unknown; onRetry: () => void; compact?: boolean }) {
  const t = useTranslate();
  const traceId = error instanceof ApiError && typeof error.details === "object" && error.details
    ? (error.details as { traceId?: string }).traceId
    : undefined;
  return <div className={cn("flex flex-col items-start justify-center gap-3 rounded-card border border-destructive/30 bg-destructive-bg", compact ? "min-h-28 p-4" : "min-h-40 p-6")}>
    <div className="flex items-center gap-2 font-semibold text-destructive"><TriangleAlert className="size-4" />{t("This section could not be loaded")}</div>
    {traceId && <p className="text-xs text-muted-foreground">{t("Reference:")} {traceId}</p>}
    <Button variant="outline" size="sm" onClick={onRetry}><RefreshCw />{t("Retry")}</Button>
  </div>;
}

function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn("min-h-40 animate-pulse rounded-card border border-border bg-muted/70", className)} />;
}

function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return <article className={cn("min-w-0 overflow-hidden rounded-card border border-border bg-card p-5 shadow-sm shadow-primary/5 sm:p-6", className)}>{children}</article>;
}

function SectionTitle({ icon: Icon, title, caption }: { icon: typeof Target; title: string; caption?: string }) {
  const t = useTranslate();
  return <div className="mb-5 flex items-start gap-3">
    <span className="grid size-10 shrink-0 place-items-center rounded-nav bg-primary-soft text-primary"><Icon className="size-5" /></span>
    <div className="min-w-0"><h2 className="text-lg font-semibold text-foreground">{title}</h2>{caption && <p className="mt-0.5 text-sm text-muted-foreground">{t(caption)}</p>}</div>
  </div>;
}

function EmptyState({ children }: { children: React.ReactNode }) {
  return <div className="flex min-h-28 items-center justify-center rounded-frame border border-dashed border-border bg-muted/30 p-5 text-center text-sm text-muted-foreground">{children}</div>;
}

function formatDuration(seconds: number, fa: boolean) {
  const minutes = Math.round(seconds / 60);
  if (fa) return minutes < 60 ? `${minutes} دقیقه` : `${Math.floor(minutes / 60)} ساعت و ${minutes % 60} دقیقه`;
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours}h ${rest}m` : `${hours}h`;
}

function formatDate(value: string, fa: boolean) {
  return new Intl.DateTimeFormat(fa ? "fa-IR" : "en-US", { month: "short", day: "numeric" }).format(new Date(`${value}T12:00:00`));
}

function ActionButton({ action, primary = false }: { action: DashboardSummary["nextActions"][number]; primary?: boolean }) {
  const t = useTranslate();
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  const href = staticActionHref(action.kind, action.resourceId);
  const label = actionLabels[action.kind];

  if (href) return <Button asChild variant={primary ? "default" : "outline"}><Link href={href}>{t(label)}<ArrowRight /></Link></Button>;

  async function resolveAttempt() {
    if (!action.resourceId || pending) return;
    setPending(true);
    setFailed(false);
    try {
      const attempt = action.kind === "ResumeReading"
        ? await dashboardApi.attempt(action.resourceId)
        : await dashboardApi.attemptResult(action.resourceId);
      if (action.kind === "ResumeReading") {
        router.push(`${DASHBOARD_ROUTES.READING}/${encodeURIComponent(attempt.passageId)}/test`);
      } else {
        router.push(`${DASHBOARD_ROUTES.READING}/${encodeURIComponent(attempt.passageId)}/review/${encodeURIComponent(action.resourceId)}`);
      }
    } catch {
      setFailed(true);
      setPending(false);
    }
  }

  return <div className="flex flex-col items-start gap-1">
    <Button variant={primary ? "default" : "outline"} disabled={pending || !action.resourceId} onClick={() => void resolveAttempt()}>
      {pending ? t("Opening…") : t(label)}<ArrowRight />
    </Button>
    {failed && <span className="text-xs text-destructive">{t("Could not open this activity. Try again.")}</span>}
  </div>;
}

function AccuracyRows({ widget }: { widget: ReadingAccuracyResponse["readingAccuracy"] }) {
  const t = useTranslate();
  if (widget.state !== "Ready" || !widget.data) return <EmptyState>{t("Complete a Reading test to see your accuracy.")}</EmptyState>;
  return <div className="space-y-5">
    <div className="flex flex-wrap items-end justify-between gap-2"><div><p className="text-4xl font-bold text-foreground">{widget.data.accuracyPercent}%</p><p className="text-sm text-muted-foreground">{t("Overall, last 30 days")}</p></div><p className="text-sm font-medium text-muted-foreground">{widget.data.correctAnswers}/{widget.data.totalQuestions} {t("correct")}</p></div>
    {widget.data.byQuestionType.map((item) => {
      const value = item.accuracyPercent ?? 0;
      return <div key={item.questionType}>
        <div className="mb-2 flex items-center justify-between gap-3 text-sm"><span className="font-medium text-foreground">{questionLabels[item.questionType]}</span><span className="text-muted-foreground">{item.accuracyPercent == null ? t("No attempts") : `${item.accuracyPercent}%`}</span></div>
        <div className="h-2.5 overflow-hidden rounded-pill bg-muted"><div className="h-full rounded-pill bg-linear-to-r from-primary to-rainbow-2 transition-[width]" style={{ width: `${value}%` }} /></div>
      </div>;
    })}
  </div>;
}

function Metric({ value, label, icon: Icon }: { value: string | number; label: string; icon: typeof Target }) {
  const t = useTranslate();
  return <div className="flex items-center gap-3 rounded-frame border border-border bg-card p-4 shadow-sm shadow-primary/5">
    <span className="grid size-10 shrink-0 place-items-center rounded-nav bg-primary-soft text-primary"><Icon className="size-5" /></span>
    <div><p className="text-2xl font-bold text-foreground">{value}</p><p className="text-xs text-muted-foreground">{t(label)}</p></div>
  </div>;
}

export function DashboardHome() {
  const t = useTranslate();
  const { user } = useAuth();
  const timeZone = getBrowserTimeZone();
  const fa = usePersian();
  const queries = useDashboardQueries(user?.id ?? "", timeZone);
  const summary = queries.summary.data;
  const accuracy = queries.accuracy.data?.readingAccuracy;
  const latestReading = queries.latestReading.data?.latestReading;
  const latestWriting = queries.latestWriting.data?.latestWriting;
  const trend = queries.trend.data?.readingTrend;
  const reviews = queries.reviews.data?.reviews;
  const study = queries.studyTime.data?.studyTime;
  const reviewSummaryAvailable = Boolean(summary?.capabilities.reviewSummary);
  const dueVocabularyCount = reviewSummaryAvailable && reviews?.state === "Ready"
    ? reviews.data?.dueVocabularyCount ?? reviews.data?.dueCount ?? 0
    : queries.dueReviews.data?.totalCount ?? 0;
  const dueParaphraseCount = reviewSummaryAvailable && reviews?.state === "Ready" ? reviews.data?.dueParaphraseCount ?? 0 : 0;
  const totalDue = dueVocabularyCount + dueParaphraseCount;

  if (queries.summary.isPending) return <div className="grid gap-5"><Skeleton className="h-28" /><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><Skeleton /><Skeleton /><Skeleton /><Skeleton /></div><Skeleton className="h-64" /></div>;
  if (queries.summary.isError) return <WidgetError error={queries.summary.error} onRetry={() => void queries.summary.refetch()} />;
  if (!summary) return null;
  const firstName = summary.learner.displayName.trim().split(/\s+/)[0];

  return <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
    <header className="overflow-hidden rounded-card bg-linear-to-br from-gradient-from to-gradient-to p-6 text-white shadow-lg shadow-primary/15 sm:p-8">
      <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
        <div className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-3 sm:gap-x-5 sm:gap-y-1">
          <span aria-hidden className="grid size-18 place-items-center overflow-hidden rounded-full bg-white/15 text-3xl font-semibold shadow-lg ring-2 ring-white/60 sm:row-span-2 sm:size-24 sm:text-4xl">
            <ProfilePhoto fallback={Array.from(firstName)[0]?.toUpperCase() ?? "?"} />
          </span>
          <div className="min-w-0 sm:self-end">
            <p className="text-sm text-white/75">{t("Welcome back")}</p>
            <h1 className="mt-1 text-3xl font-bold wrap-anywhere sm:text-4xl">{t("Hi,")} <bdi>{firstName}</bdi></h1>
          </div>
          <p className="col-span-2 max-w-xl text-sm text-white/80 sm:col-span-1 sm:self-start">{t("Your learning progress, next activities and recent results—all in one place.")}</p>
        </div>
        {summary.nextActions[0] && <ActionButton action={summary.nextActions[0]} primary />}
      </div>
    </header>

    <section aria-label={t("Learning overview")} className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <Metric icon={FileText} value={summary.completedReadingAttempts} label={t("Reading tests")} />
      <Metric icon={BookOpenCheck} value={summary.completedLessons} label={t("Lessons completed")} />
      <Metric icon={PenLine} value={summary.writingCredits.balance} label={t("Writing credits")} />
      <Metric icon={BrainCircuit} value={summary.mistakesNeedingPracticeCount} label={t("Mistakes to practice")} />
    </section>

    <div className="grid gap-6 xl:grid-cols-[1.25fr_.75fr]">
      <Card><SectionTitle icon={Target} title={t("Reading accuracy")} caption={t("Performance by question type over the last 30 days")} />
        {queries.accuracy.isPending ? <Skeleton /> : queries.accuracy.isError ? <WidgetError compact error={queries.accuracy.error} onRetry={() => void queries.accuracy.refetch()} /> : accuracy ? <AccuracyRows widget={accuracy} /> : null}
      </Card>
      <Card><SectionTitle icon={Sparkles} title={t("Up next")} caption={t("Recommended in priority order")} />
        {summary.nextActions.length ? <ol className="space-y-3">{summary.nextActions.map((action, index) => <li key={`${action.kind}-${action.resourceId ?? index}`} className="flex items-center gap-3 rounded-frame border border-border bg-muted/25 p-3"><span className="grid size-7 shrink-0 place-items-center rounded-full bg-primary text-xs font-bold text-primary-foreground">{index + 1}</span><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-foreground">{action.title}</p><p className="text-xs text-muted-foreground">{t(actionLabels[action.kind])}</p></div>{index > 0 && <ActionButton action={action} />}</li>)}</ol> : <EmptyState>{t("You are all caught up. Pick a new Reading test when you are ready.")}</EmptyState>}
      </Card>
    </div>

    <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
      <Card className="flex min-h-64 flex-col"><SectionTitle icon={FileText} title={t("Latest Reading")} />
        {queries.latestReading.isPending ? <Skeleton /> : queries.latestReading.isError ? <WidgetError compact error={queries.latestReading.error} onRetry={() => void queries.latestReading.refetch()} /> : latestReading?.state === "Ready" && latestReading.data ? <><p className="truncate font-semibold text-foreground">{latestReading.data.passageTitle}</p><div className="mt-3 flex items-end gap-3"><p className="text-4xl font-bold">{latestReading.data.rawScore}/{latestReading.data.totalQuestions}</p>{latestReading.data.estimatedBand != null && <span className="mb-1 rounded-pill bg-primary-soft px-3 py-1 text-xs font-semibold text-primary">{t("Estimated band")} {latestReading.data.estimatedBand}</span>}</div><p className="mt-2 text-sm text-muted-foreground">{latestReading.data.mistakes.length} {t("mistake")}{fa || latestReading.data.mistakes.length === 1 ? "" : "s"} {t("highlighted")}</p><Button asChild variant="outline" className="mt-auto self-start"><Link href={`${DASHBOARD_ROUTES.READING}/${latestReading.data.passageId}/review/${latestReading.data.attemptId}`}>{t("Review result")}<ArrowRight /></Link></Button></> : <EmptyState>{t("No completed Reading test yet.")}</EmptyState>}
      </Card>

      <Card className="flex min-h-64 flex-col"><SectionTitle icon={PenLine} title={t("Latest Writing")} />
        {queries.latestWriting.isPending ? <Skeleton /> : queries.latestWriting.isError ? <WidgetError compact error={queries.latestWriting.error} onRetry={() => void queries.latestWriting.refetch()} /> : latestWriting?.state === "Ready" && latestWriting.data ? <><div className="flex items-start justify-between gap-3"><div><p className="line-clamp-2 font-semibold text-foreground">{latestWriting.data.latestSubmission.title}</p><p className="mt-1 text-sm text-muted-foreground">{t(latestWriting.data.latestSubmission.status)}</p></div>{latestWriting.data.latestSuccessfulFeedback && <span className="rounded-pill bg-primary-soft px-3 py-1 text-sm font-bold text-primary">{t("Band")} {latestWriting.data.latestSuccessfulFeedback.estimatedOverallBand}</span>}</div><Button asChild variant="outline" className="mt-auto self-start"><Link href={`${DASHBOARD_ROUTES.WRITING}/essays/${latestWriting.data.latestSubmission.submissionId}`}>{t("View essay")}<ArrowRight /></Link></Button></> : <><EmptyState>{t("No Writing submission yet.")}</EmptyState>{summary.capabilities.writingSubmissionEnabled && <Button asChild className="mt-4 self-start"><Link href={DASHBOARD_ROUTES.WRITING}>{t("Start writing")}</Link></Button>}</>}
      </Card>

      <Card className="flex min-h-64 flex-col"><SectionTitle icon={Sparkles} title={t("Reviews due")} />
        {(reviewSummaryAvailable ? queries.reviews.isPending : queries.dueReviews.isPending) ? <Skeleton /> : (reviewSummaryAvailable ? queries.reviews.isError : queries.dueReviews.isError) ? <WidgetError compact error={reviewSummaryAvailable ? queries.reviews.error : queries.dueReviews.error} onRetry={() => void (reviewSummaryAvailable ? queries.reviews.refetch() : queries.dueReviews.refetch())} /> : <><p className="text-4xl font-bold text-foreground">{totalDue}</p><div className="mt-3 flex flex-wrap gap-2"><span className="rounded-pill bg-primary-soft px-3 py-1 text-xs text-primary">{dueVocabularyCount} {t("vocabulary")}</span>{summary.capabilities.paraphraseReviews && <span className="rounded-pill bg-primary-soft px-3 py-1 text-xs text-primary">{dueParaphraseCount} {t("paraphrases")}</span>}</div>{summary.capabilities.reviewHistory && reviews?.state === "Ready" && <p className="mt-3 text-sm text-muted-foreground">{reviews.data?.reviewedThisWeek ?? 0} {t("SRS reviews this week")}</p>}<Button asChild variant="outline" className="mt-auto self-start"><Link href={dueVocabularyCount ? DASHBOARD_ROUTES.WORD_CARDS : DASHBOARD_ROUTES.PARAPHRASE}>{t("Start review")}<ArrowRight /></Link></Button></>}
      </Card>
    </div>

    <div className="grid gap-6 lg:grid-cols-2">
      <Card><SectionTitle icon={TrendingUp} title={t("Estimated Reading band")} caption={t("Last eight weeks")} />
        {queries.trend.isPending ? <Skeleton /> : queries.trend.isError ? <WidgetError compact error={queries.trend.error} onRetry={() => void queries.trend.refetch()} /> : trend?.state === "Ready" && trend.data ? <><div className="mb-5 flex items-baseline gap-2"><p className="text-4xl font-bold">{trend.data.latestEstimatedBand}</p><span className="text-sm text-muted-foreground">{t("latest estimate")}</span></div><div className="flex h-32 items-end gap-2" aria-label={t("Eight-week Reading band trend")}>{trend.data.points.map((point) => <div key={point.weekStart} className="flex h-full flex-1 flex-col items-center justify-end gap-2"><div title={point.estimatedBand == null ? t("No score") : t("Estimated band {0}", point.estimatedBand)} className={cn("w-full max-w-10 rounded-t-md", point.estimatedBand == null ? "h-1 bg-muted" : "bg-linear-to-t from-primary to-rainbow-2")} style={point.estimatedBand == null ? undefined : { height: `${Math.max(14, point.estimatedBand * 11)}%` }} /><span className="text-[10px] text-muted-foreground">{formatDate(point.weekStart, fa)}</span></div>)}</div></> : <EmptyState>{t("Your trend will appear after a scored Reading test.")}</EmptyState>}
      </Card>

      <Card><SectionTitle icon={Clock3} title={t("Study time")} caption={t("Active learning this week")} />
        {queries.studyTime.isPending ? <Skeleton /> : queries.studyTime.isError ? <WidgetError compact error={queries.studyTime.error} onRetry={() => void queries.studyTime.refetch()} /> : study?.state === "Ready" && study.data ? <><p className="mb-5 text-4xl font-bold">{formatDuration(study.data.totalSeconds, fa)}</p><div className="flex h-28 items-end gap-3">{study.data.days.map((day) => { const max = Math.max(...study.data!.days.map((item) => item.seconds), 1); return <div key={day.date} className="flex h-full flex-1 flex-col items-center justify-end gap-2"><div className="w-full max-w-9 rounded-t-md bg-primary/80" style={{ height: `${Math.max(day.seconds ? 8 : 2, (day.seconds / max) * 100)}%` }} title={formatDuration(day.seconds, fa)} /><span className="text-[10px] text-muted-foreground">{new Intl.DateTimeFormat(fa ? "fa-IR" : "en-US", { weekday: "short" }).format(new Date(`${day.date}T12:00:00`))}</span></div>; })}</div></> : <EmptyState>{summary.capabilities.studyTimeTracking ? t("Start a lesson or test to record active study time.") : t("Study-time tracking is not available yet.")}</EmptyState>}
      </Card>
    </div>

    {summary.suggestedLesson && <Card className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><div className="flex items-start gap-3"><span className="grid size-11 shrink-0 place-items-center rounded-nav bg-primary-soft text-primary"><Languages className="size-5" /></span><div><p className="text-xs font-semibold tracking-wider text-primary uppercase">{t("Suggested lesson")}</p><h2 className="mt-1 text-lg font-semibold">{summary.suggestedLesson.title}</h2><p className="text-sm text-muted-foreground">{summary.suggestedLesson.recommendation?.action ?? "Learn"} {t("based on your recent activity.")}</p></div></div><Button asChild variant="outline"><Link href={DASHBOARD_ROUTES.LESSONS}>{t("View lessons")}<ArrowRight /></Link></Button></Card>}
  </div>;
}
