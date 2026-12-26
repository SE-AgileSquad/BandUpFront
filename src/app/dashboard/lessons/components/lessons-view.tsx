"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, BookOpen, Check, ChevronLeft, ChevronRight, CircleCheck, GraduationCap, ImageOff, LoaderCircle, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Translate } from "@/i18n/format";
import { useCopy, usePersian, useTranslate } from "@/i18n/language";
import { cn } from "@/lib/utils";
import {
    useCompleteLessonMutation,
    useLessonPhotoQuery,
    useLessonQuery,
    useLessonsQuery,
} from "../api/lessons.queries";
import type { Lesson, LessonListItem, LessonQuestionType } from "../api/lessons.api";

type LessonFilter = "all" | LessonQuestionType;

const PAGE_SIZE = 20;

const createLessonsCopy = (t: Translate) => ({
    filtersLabel: t("Filter lessons"),
    filters: [
        { key: "all" as const, label: t("All lessons") },
        { key: "TrueFalseNotGiven" as const, label: t("True / False / Not Given") },
        { key: "SentenceCompletion" as const, label: t("Sentence completion") },
    ],
    questionType: (type: LessonQuestionType) =>
        type === "TrueFalseNotGiven" ? t("True / False / Not Given") : t("Sentence completion"),
    completed: t("Completed"),
    notCompleted: t("Not completed"),
    page: (current: number, total: number) => t("Page {0} of {1}", current, total),
    emptyTitle: t("No lessons available"),
    emptyFilter: t("No lessons match this question type."),
    emptyText: t("Published lessons will appear here."),
    loadError: t("Couldn't load lessons. Check your connection and try again."),
    detailError: t("Couldn't load this lesson. It may no longer be available."),
    retry: t("Try again"),
    previous: t("Previous page"),
    next: t("Next page"),
    pagination: t("Lesson pages"),
    selectTitle: t("Select a lesson"),
    selectText: t("Choose a lesson from the list to read its content and examples."),
    back: t("Back to lessons"),
    body: t("Lesson content"),
    examples: t("Examples"),
    evidence: t("Evidence sentence"),
    paraphrase: t("Paraphrase"),
    markComplete: t("Mark as complete"),
    markingComplete: t("Marking complete…"),
    completedMessage: t("This lesson is complete."),
    completionError: t("Couldn't mark this lesson complete. Please try again."),
    photoAlt: t("Lesson illustration"),
});

function makeLessonUrl(search: string, lessonId?: string) {
    const params = new URLSearchParams(search);
    if (lessonId) params.set("lessonId", lessonId);
    else params.delete("lessonId");
    const query = params.toString();
    return query ? `/dashboard/lessons?${query}` : "/dashboard/lessons";
}

export function LessonsView() {
    const copy = useCopy(createLessonsCopy);
    const router = useRouter();
    const searchParams = useSearchParams();
    const selectedId = searchParams.get("lessonId");
    const [filter, setFilter] = useState<LessonFilter>("all");
    const [page, setPage] = useState(1);
    const questionType = filter === "all" ? undefined : filter;
    const lessons = useLessonsQuery(questionType, page);
    const selected = useLessonQuery(selectedId);
    const listItems = lessons.data ? [...lessons.data.items].sort((a, b) => a.sortOrder - b.sortOrder) : [];
    const pageCount = lessons.data
        ? Math.max(1, Math.ceil(lessons.data.totalCount / (lessons.data.pageSize || PAGE_SIZE)))
        : 1;

    const filterLessons = (next: LessonFilter) => {
        setFilter(next);
        setPage(1);
    };

    return (
        <div className="relative isolate flex min-w-0 flex-col gap-3 xl:h-[calc(100dvh-11rem)] xl:min-h-0 xl:overflow-hidden">
            <div className="relative z-10 flex min-h-0 min-w-0 flex-1 flex-col gap-3">
            <div className={cn("w-full max-w-full shrink-0 overflow-x-auto pb-1", selectedId && "hidden xl:block")} role="group" aria-label={copy.filtersLabel}>
                <div className="flex w-max min-w-0 flex-nowrap gap-1 rounded-pill border border-border bg-card p-1">
                    {copy.filters.map((item) => {
                        const active = filter === item.key;
                        return (
                            <button
                                key={item.key}
                                type="button"
                                aria-pressed={active}
                                onClick={() => filterLessons(item.key)}
                                className={cn(
                                    "min-h-10 shrink-0 whitespace-nowrap rounded-pill px-4 py-2 text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-ring",
                                    active
                                        ? "bg-primary text-primary-foreground"
                                        : "text-muted-foreground hover:bg-primary-soft hover:text-primary",
                                )}
                            >
                                {item.label}
                            </button>
                        );
                    })}
                </div>
            </div>

            <div className="grid min-w-0 gap-4 xl:min-h-0 xl:flex-1 xl:grid-cols-[minmax(285px,0.82fr)_minmax(0,2fr)]">
            <section className={cn(
                "min-w-0 space-y-4 rounded-card border border-border bg-primary-soft/35 p-3 sm:p-4 xl:flex xl:min-h-0 xl:flex-col xl:overflow-hidden",
                selectedId ? "hidden xl:flex" : "block",
            )}>
                {lessons.isPending ? (
                    <LessonListSkeleton />
                ) : lessons.isError ? (
                    <InlineError message={copy.loadError} retryLabel={copy.retry} onRetry={() => void lessons.refetch()} />
                ) : listItems.length === 0 ? (
                    <div className="rounded-card border border-border bg-card p-6 text-center">
                        <BookOpen aria-hidden className="mx-auto size-8 text-primary" />
                        <h2 className="mt-3 text-lg font-semibold text-foreground">{copy.emptyTitle}</h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            {filter === "all" ? copy.emptyText : copy.emptyFilter}
                        </p>
                    </div>
                ) : (
                    <>
                        <ul className="grid min-w-0 list-none content-start gap-3 overflow-x-hidden overflow-y-auto p-0 xl:min-h-0 xl:flex-1 xl:overscroll-contain">
                            {listItems.map((lesson) => (
                                <li key={lesson.id} className="min-w-0">
                                    <LessonListCard
                                        lesson={lesson}
                                        selected={lesson.id === selectedId}
                                        copy={copy}
                                        onSelect={() => router.push(makeLessonUrl(searchParams.toString(), lesson.id))}
                                    />
                                </li>
                            ))}
                        </ul>
                        <Pagination
                            page={page}
                            pageCount={pageCount}
                            previousLabel={copy.previous}
                            nextLabel={copy.next}
                            paginationLabel={copy.pagination}
                            pageLabel={copy.page(page, pageCount)}
                            onPageChange={setPage}
                        />
                    </>
                )}
            </section>

            <section aria-live="polite" className={cn(
                "min-w-0 xl:min-h-0 xl:overflow-y-auto xl:overscroll-contain",
                selectedId ? "block" : "hidden xl:block",
            )}>
                {!selectedId ? (
                    <div className="grid min-h-72 place-items-center rounded-card border border-dashed border-border bg-card/70 p-8 text-center">
                        <div className="max-w-sm">
                            <BookOpen aria-hidden className="mx-auto size-10 text-primary" />
                            <h2 className="mt-4 text-xl font-bold text-foreground">{copy.selectTitle}</h2>
                            <p className="mt-2 text-sm leading-6 text-muted-foreground">{copy.selectText}</p>
                        </div>
                    </div>
                ) : selected.isPending ? (
                    <LessonDetailSkeleton />
                ) : selected.isError || !selected.data ? (
                    <div className="rounded-card border border-border bg-card p-6">
                        <button
                            type="button"
                            className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
                            onClick={() => router.push(makeLessonUrl(searchParams.toString()))}
                        >
                            <ArrowLeft aria-hidden className="size-4 rtl:rotate-180" />{copy.back}
                        </button>
                        <InlineError
                            message={copy.detailError}
                            retryLabel={copy.retry}
                            onRetry={() => void selected.refetch()}
                        />
                    </div>
                ) : (
                    <LessonDetail
                        key={selected.data.id}
                        lesson={selected.data}
                        copy={copy}
                        onBack={() => router.push(makeLessonUrl(searchParams.toString()))}
                    />
                )}
            </section>
            </div>
            </div>
        </div>
    );
}

type LessonCopy = ReturnType<typeof createLessonsCopy>;

function LessonListCard({ lesson, selected, copy, onSelect }: {
    lesson: LessonListItem;
    selected: boolean;
    copy: LessonCopy;
    onSelect: () => void;
}) {
    return (
        <button
            type="button"
            aria-pressed={selected}
            onClick={onSelect}
            className={cn(
                "flex w-full min-w-0 items-center gap-2.5 rounded-card border bg-card p-2.5 text-start transition-colors focus-visible:ring-2 focus-visible:ring-ring",
                selected ? "border-primary" : "border-border hover:border-primary/60 hover:bg-primary-soft/40",
            )}
        >
            <LessonThumbnail lesson={lesson} alt={copy.photoAlt} />
            <span className="min-w-0 flex-1">
                <span className="inline-block max-w-full truncate rounded-pill bg-primary-soft px-2.5 py-1 text-[11px] font-semibold text-primary">
                    {copy.questionType(lesson.questionType)}
                </span>
                <span dir="ltr" lang="en" className="mt-1.5 block truncate text-start text-base font-bold text-foreground">
                    {lesson.title}
                </span>
                <span className={cn(
                    "mt-1.5 inline-flex items-center gap-1.5 text-xs font-semibold",
                    lesson.isCompleted ? "text-success" : "text-muted-foreground",
                )}>
                    {lesson.isCompleted ? <CircleCheck aria-hidden className="size-4" /> : <BookOpen aria-hidden className="size-4" />}
                    {lesson.isCompleted ? copy.completed : copy.notCompleted}
                </span>
            </span>
            {selected && <Check aria-hidden className="size-5 shrink-0 text-primary" />}
        </button>
    );
}

function LessonThumbnail({ lesson, alt }: { lesson: LessonListItem; alt: string }) {
    const [failedSrc, setFailedSrc] = useState<string | null>(null);
    const src = lesson.photo?.url;
    return (
        <span className="relative grid size-14 shrink-0 place-items-center overflow-hidden rounded-xl bg-primary-soft text-primary sm:size-16 xl:size-[76px]">
            {src && failedSrc !== src ? (
                // The list response includes a URL for its optional lesson thumbnail.
                // eslint-disable-next-line @next/next/no-img-element
                <img src={src} alt={alt} className="absolute inset-0 size-full object-cover" onError={() => setFailedSrc(src)} />
            ) : (
                <GraduationCap aria-hidden className="size-8" />
            )}
        </span>
    );
}

function LessonDetail({ lesson, copy, onBack }: { lesson: Lesson; copy: LessonCopy; onBack: () => void }) {
    const isPersian = usePersian();
    const completion = useCompleteLessonMutation(lesson.id);
    const sortedExamples = [...lesson.examples].sort((a, b) => a.sortOrder - b.sortOrder);
    const paragraphs = lesson.body.split(/\r?\n/).filter((paragraph) => paragraph.trim().length > 0);

    return (
        <article className="overflow-hidden rounded-card border border-border bg-card shadow-sm">
            <div className="p-4 sm:p-6">
                <button
                    type="button"
                    onClick={onBack}
                    className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline xl:hidden"
                >
                    <ArrowLeft aria-hidden className="size-4 rtl:rotate-180" />{copy.back}
                </button>
                {lesson.photo && <LessonHeroPhoto lesson={lesson} alt={copy.photoAlt} />}
                <div className={cn(lesson.photo && "mt-5")}>
                    <span className="inline-flex rounded-pill bg-primary-soft px-3 py-1.5 text-xs font-semibold text-primary">
                        {copy.questionType(lesson.questionType)}
                    </span>
                    <h2 dir="ltr" lang="en" className="mt-3 text-2xl leading-tight font-bold text-foreground sm:text-3xl">
                        {lesson.title}
                    </h2>
                </div>

                <div className="mt-6 border-t border-border pt-5">
                    <h3 className="flex items-center gap-2 text-lg font-bold text-foreground">
                        <BookOpen aria-hidden className="size-5 text-primary" />{copy.body}
                    </h3>
                    <div dir="ltr" lang="en" className="mt-3 space-y-4 text-start text-[15px] leading-7 text-foreground/90">
                        {paragraphs.map((paragraph, index) => <p key={`${index}-${paragraph.slice(0, 24)}`}>{paragraph}</p>)}
                    </div>
                </div>

                {sortedExamples.length > 0 && (
                    <div className="mt-6 border-t border-border pt-5">
                        <h3 className="text-lg font-bold text-foreground">{copy.examples}</h3>
                        <ol className="mt-3 grid list-none gap-3 p-0">
                            {sortedExamples.map((example, index) => (
                                <li key={`${example.sortOrder}-${index}`} className="rounded-xl bg-primary-soft/70 p-4">
                                    <p className="text-sm font-bold text-primary">{copy.evidence}</p>
                                    <p dir="ltr" lang="en" className="mt-1 text-start leading-6 text-foreground">{example.evidenceSentence}</p>
                                    <p className="mt-3 text-sm font-bold text-primary">{copy.paraphrase}</p>
                                    <p dir="ltr" lang="en" className="mt-1 text-start leading-6 text-foreground">{example.paraphrase}</p>
                                </li>
                            ))}
                        </ol>
                    </div>
                )}

                <div className="mt-6 border-t border-border pt-5">
                    {completion.isError && <p role="alert" className="mb-3 text-sm text-destructive">{copy.completionError}</p>}
                    {lesson.isCompleted ? (
                        <div className="flex items-center gap-2 rounded-xl bg-success-bg px-4 py-3 font-semibold text-success">
                            <CircleCheck aria-hidden className="size-5" />{copy.completedMessage}
                        </div>
                    ) : (
                        <Button
                            type="button"
                            variant="gradient"
                            className="w-full"
                            disabled={completion.isPending}
                            onClick={() => completion.mutate()}
                        >
                            {completion.isPending
                                ? <><LoaderCircle aria-hidden className="animate-spin" />{copy.markingComplete}</>
                                : <><Check aria-hidden />{copy.markComplete}<span className="ms-auto">{isPersian ? <ArrowLeft aria-hidden /> : <ArrowRight aria-hidden />}</span></>}
                        </Button>
                    )}
                </div>
            </div>
        </article>
    );
}

function LessonHeroPhoto({ lesson, alt }: { lesson: Lesson; alt: string }) {
    const photo = useLessonPhotoQuery(lesson.id, Boolean(lesson.photo));
    const [failedSrc, setFailedSrc] = useState<string | null>(null);
    const src = photo.data;
    return (
        <div className="relative grid h-44 place-items-center overflow-hidden rounded-2xl bg-primary-soft sm:h-56 lg:h-60">
            {src && failedSrc !== src ? (
                // The learner photo endpoint returns the image source string.
                // eslint-disable-next-line @next/next/no-img-element
                <img src={src} alt={alt} className="absolute inset-0 size-full object-cover" onError={() => setFailedSrc(src)} />
            ) : photo.isPending ? (
                <LoaderCircle aria-label={alt} className="size-7 animate-spin text-primary" />
            ) : (
                <ImageOff aria-hidden className="size-8 text-primary" />
            )}
        </div>
    );
}

function Pagination({ page, pageCount, pageLabel, paginationLabel, previousLabel, nextLabel, onPageChange }: {
    page: number;
    pageCount: number;
    pageLabel: string;
    paginationLabel: string;
    previousLabel: string;
    nextLabel: string;
    onPageChange: (page: number) => void;
}) {
    const isPersian = usePersian();
    if (pageCount <= 1) return null;
    const PreviousIcon = isPersian ? ChevronRight : ChevronLeft;
    const NextIcon = isPersian ? ChevronLeft : ChevronRight;
    return (
        <nav aria-label={paginationLabel} className="flex items-center justify-between gap-2 rounded-xl border border-border bg-card p-2">
            <Button type="button" variant="outline" size="sm" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
                <PreviousIcon aria-hidden />{previousLabel}
            </Button>
            <span className="text-xs font-medium text-muted-foreground">{pageLabel}</span>
            <Button type="button" variant="outline" size="sm" disabled={page >= pageCount} onClick={() => onPageChange(page + 1)}>
                {nextLabel}<NextIcon aria-hidden />
            </Button>
        </nav>
    );
}

function InlineError({ message, retryLabel, onRetry }: { message: string; retryLabel: string; onRetry: () => void }) {
    return (
        <div role="alert" className="grid justify-items-center gap-3 rounded-card border border-border bg-card p-6 text-center">
            <p className="max-w-md text-sm leading-6 text-muted-foreground">{message}</p>
            <Button type="button" variant="outline" onClick={onRetry}><RotateCw aria-hidden />{retryLabel}</Button>
        </div>
    );
}

export function LessonsViewSkeleton() {
    const t = useTranslate();
    return (
        <div role="status" aria-label={t("Loading lessons")} className="grid gap-4 xl:h-[calc(100dvh-11rem)] xl:min-h-0 xl:overflow-hidden xl:grid-cols-[minmax(285px,0.82fr)_minmax(0,2fr)]">
            <LessonListSkeleton />
            <LessonDetailSkeleton />
        </div>
    );
}

function LessonListSkeleton() {
    return (
        <div className="space-y-3" aria-hidden="true">
            <div className="h-10 w-48 animate-pulse rounded-pill bg-muted" />
            {[0, 1, 2, 3].map((item) => <div key={item} className="h-[112px] animate-pulse rounded-card border border-border bg-card" />)}
        </div>
    );
}

function LessonDetailSkeleton() {
    const t = useTranslate();
    return (
        <div role="status" className="space-y-5 rounded-card border border-border bg-card p-5" aria-label={t("Loading lesson")}>
            <div aria-hidden="true" className="h-48 animate-pulse rounded-2xl bg-muted" />
            <div aria-hidden="true" className="h-7 w-2/3 animate-pulse rounded bg-muted" />
            <div aria-hidden="true" className="h-28 animate-pulse rounded bg-muted" />
        </div>
    );
}
