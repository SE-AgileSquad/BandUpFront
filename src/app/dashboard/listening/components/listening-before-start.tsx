"use client";

import { useState, type ComponentType } from "react";
import Image from "next/image";
import {
    Ban,
    BookOpenCheck,
    CirclePlay,
    Clock3,
    Headphones,
    MoonStar,
    Volume2,
    type LucideProps,
} from "lucide-react";
import { usePersian, useTranslate } from "@/i18n/language";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { listeningPhotoUrl } from "../_shared/api";
import { useListeningAudioReadinessQuery } from "../_shared/api/listening.queries";
import { formatListeningDuration } from "../_shared/lib/format-listening";
import type { ListeningAttempt, ListeningQuestion } from "../_shared/types";

type ListeningBeforeStartProps = {
    attempt: ListeningAttempt;
    starting: boolean;
    startError: boolean;
    onStart: () => void;
};

const TIPS = [
    { icon: Volume2, title: "Set your volume", detail: "Pick a comfortable level first." },
    { icon: CirclePlay, title: "Audio plays once", detail: "It starts once and cannot repeat." },
    { icon: Ban, title: "No pause or rewind", detail: "Answer as you listen." },
    { icon: MoonStar, title: "Find a quiet place", detail: "Fewer distractions help." },
] satisfies { icon: ComponentType<LucideProps>; title: string; detail: string }[];

function ListeningArtwork({ src, label, icon: Icon }: {
    src: string;
    label: string;
    icon: ComponentType<LucideProps>;
}) {
    const [imageFailed, setImageFailed] = useState(false);
    return (
        <div role="img" aria-label={label} className="relative grid size-28 shrink-0 place-items-center sm:size-36">
            {imageFailed ? (
                <Icon aria-hidden className="size-16 text-primary/70" strokeWidth={1.4} />
            ) : (
                <Image
                    src={src}
                    alt=""
                    width={144}
                    height={144}
                    className="size-full object-contain"
                    onError={() => setImageFailed(true)}
                />
            )}
        </div>
    );
}

function RecordingCover({ src, isPersian }: { src: string | null; isPersian: boolean }) {
    const [imageFailed, setImageFailed] = useState(false);
    return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden bg-primary-soft">
            {src && !imageFailed ? (
                <Image
                    src={src}
                    alt=""
                    fill
                    unoptimized
                    crossOrigin="use-credentials"
                    sizes="100vw"
                    className="object-cover object-[40%_center]"
                    onError={() => setImageFailed(true)}
                />
            ) : null}
            <div className={`absolute inset-0 ${isPersian ? "bg-gradient-to-r" : "bg-gradient-to-l"} from-card/10 via-card/70 to-card`} />
        </div>
    );
}

function questionHint(question: ListeningQuestion, t: ReturnType<typeof useTranslate>) {
    if (question.type === "SingleChoice") return question.options.map((option) => option.text).join(" · ");
    const limits: string[] = [];
    if (question.wordLimit.maxWords > 0) {
        limits.push(`${question.wordLimit.maxWords} ${t(question.wordLimit.maxWords === 1 ? "word" : "words")}`);
    }
    if (question.wordLimit.maxNumbers > 0) {
        limits.push(`${question.wordLimit.maxNumbers} ${t(question.wordLimit.maxNumbers === 1 ? "number" : "numbers")}`);
    }
    return t("Maximum {0}", limits.join(` ${t("and")} `));
}

export function ListeningBeforeStart({ attempt, starting, startError, onStart }: ListeningBeforeStartProps) {
    const t = useTranslate();
    const isPersian = usePersian();
    const audio = useListeningAudioReadinessQuery(attempt.attemptId);
    const audioReady = audio.isSuccess;
    const audioChecking = audio.isPending || audio.isFetching;
    const coverSrc = attempt.coverImageUrl ?? (attempt.coverImageId ? listeningPhotoUrl(attempt.recordingVersionId) : null);

    return (
        <div className="flex w-full flex-col gap-5 pb-8">
            <header>
                <h1 className="text-2xl font-bold text-foreground">{t("Before you start")}</h1>
                <p className="mt-1 text-sm text-muted-foreground">
                    {t("Read the questions first. The timer starts only when you press Start.")}
                </p>
            </header>

            <Card className="relative gap-0 overflow-hidden rounded-card border-border bg-card p-0">
                <RecordingCover src={coverSrc} isPersian={isPersian} />
                <div className="relative z-10 flex flex-col items-center gap-4 sm:flex-row sm:items-stretch sm:justify-between sm:gap-6">
                    <div className="flex min-w-0 flex-1 flex-col items-center px-5 pb-5 text-center sm:items-start sm:px-7 sm:py-7 sm:text-start">
                        <span className="rounded-pill bg-primary-soft px-3 py-1 text-xs font-semibold text-primary">
                            {t("Part {0} · Practice", attempt.part)}
                        </span>
                        <h2
                            className="mt-2 text-xl leading-7 font-bold text-foreground"
                            style={{ WebkitTextStroke: "1px #fff", paintOrder: "stroke fill" }}
                        >
                            {attempt.title}
                        </h2>
                        {attempt.context && <p className="mt-2 text-sm leading-5 text-muted-foreground">{attempt.context}</p>}
                        <div className="mt-4 flex flex-wrap justify-center gap-3 sm:justify-start">
                            <div className="flex items-center gap-2 rounded-nav bg-muted px-3 py-2">
                                <Clock3 aria-hidden className="size-5 text-primary" />
                                <span className="text-start"><strong className="block text-sm text-foreground">{formatListeningDuration(attempt.durationMs, t)}</strong><span className="text-xs text-muted-foreground">{t("audio length")}</span></span>
                            </div>
                            <div className="flex items-center gap-2 rounded-nav bg-muted px-3 py-2">
                                <BookOpenCheck aria-hidden className="size-5 text-primary" />
                                <span className="text-start"><strong className="block text-sm text-foreground">{attempt.questions.length} {t("questions")}</strong><span className="text-xs text-muted-foreground">{t("to answer")}</span></span>
                            </div>
                        </div>
                        <div className={`mt-4 w-full rounded-nav border p-3 text-start ${audio.isError ? "border-destructive/30 bg-destructive/5" : audioReady ? "border-success/30 bg-success-bg" : "border-border bg-muted/60"}`}>
                            <p className={`text-sm font-semibold ${audio.isError ? "text-destructive" : audioReady ? "text-success" : "text-foreground"}`}>
                                {audioChecking ? t("Checking audio…") : audio.isError ? t("Audio unavailable") : t("Audio ready")}
                            </p>
                            <p className="mt-1 text-xs leading-5 text-muted-foreground">
                                {audioChecking
                                    ? t("Checking that the recording is ready before the attempt starts.")
                                    : audio.isError
                                        ? t("We could not prepare the audio. Try again before starting.")
                                        : t("The audio will play once after you start the attempt.")}
                            </p>
                            {audio.isError && <Button type="button" size="sm" variant="outline" className="mt-3" onClick={() => void audio.refetch()}>{t("Try again")}</Button>}
                        </div>
                        {startError && <p role="alert" className="mt-3 text-sm font-medium text-destructive">{t("The attempt could not start. Refresh the page and try again.")}</p>}
                        <Button type="button" className="mt-4 w-full sm:w-auto" disabled={starting || audioChecking || !audioReady} onClick={onStart}>
                            {starting ? t("Starting…") : t("Start listening")}
                        </Button>
                    </div>
                    <div className="px-5 pb-5 sm:flex sm:items-center sm:py-7 sm:pe-7 sm:ps-0">
                        <ListeningArtwork
                            src="/images/listening/headphones-warning.png"
                            label={t("Headphones and audio warning")}
                            icon={Headphones}
                        />
                    </div>
                </div>
            </Card>

            <section aria-label={t("Listening test tips")} className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {TIPS.map(({ icon: Icon, title, detail }) => (
                    <Card key={title} className="gap-3 rounded-card bg-card p-4">
                        <span className="grid size-12 place-items-center rounded-nav bg-primary-soft text-primary"><Icon aria-hidden className="size-6" /></span>
                        <div><h2 className="text-sm font-semibold text-foreground">{t(title)}</h2><p className="mt-1 text-xs leading-5 text-muted-foreground">{t(detail)}</p></div>
                    </Card>
                ))}
            </section>

            <div className="flex w-full flex-col gap-4">
                <Card className="gap-4 rounded-card bg-card p-5">
                    <div className="flex items-center gap-3">
                        <span className="grid size-12 shrink-0 place-items-center rounded-nav bg-primary-soft text-primary"><Headphones aria-hidden className="size-6" /></span>
                        <div><h2 className="font-semibold text-foreground">{t("Check your headphones")}</h2><p className="mt-1 text-xs text-muted-foreground">{t("Optional. It never blocks Start.")}</p></div>
                    </div>
                    <p className="text-sm leading-6 text-muted-foreground">{t("Set your device volume now. Once the listening attempt starts, the recording cannot be paused or replayed.")}</p>
                </Card>

                <Card className="gap-4 rounded-card bg-card p-5">
                    <div className="flex items-center justify-between gap-3">
                        <h2 className="inline-flex items-center gap-2 font-semibold text-foreground"><BookOpenCheck aria-hidden className="size-5 text-primary" />{t("Read the questions first")}</h2>
                        <span className="shrink-0 text-xs text-muted-foreground">{attempt.questions.length} {t("questions")}</span>
                    </div>
                    <ol className="flex max-h-[65vh] flex-col gap-4 overflow-y-auto overscroll-contain pe-2">
                        {attempt.questions.map((question) => (
                            <li key={question.answerSlotId} className="flex min-w-0 items-start gap-3 border-b border-border pb-4 last:border-b-0 last:pb-0">
                                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary-soft text-sm font-semibold text-primary">{question.number}</span>
                                <div className="min-w-0">
                                    <p className="text-base leading-6 font-medium text-foreground">{question.prompt}</p>
                                    <p className="mt-1 text-sm leading-5 text-muted-foreground">{questionHint(question, t)}</p>
                                </div>
                            </li>
                        ))}
                    </ol>
                </Card>
            </div>
        </div>
    );
}
