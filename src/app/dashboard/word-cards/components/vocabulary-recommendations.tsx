"use client";

import { useQuery } from "@tanstack/react-query";
import { Bot, Brain, RefreshCw, Sparkles } from "lucide-react";
import { getVocabularyRecommendations } from "../api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageTitle } from "@/components/dashboard/page-title";

const queryKey = ["vocabulary", "recommendations"] as const;

function formatDueDate(value: string) {
    const date = new Date(`${value}T00:00:00`);
    if (Number.isNaN(date.getTime())) return value;
    return new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" }).format(date);
}

function RecommendationSkeleton() {
    return (
        <div className="grid gap-4 md:grid-cols-3" aria-busy="true">
            <span className="sr-only">Loading recommendations</span>
            {Array.from({ length: 3 }, (_, index) => (
                <div key={index} className="h-56 animate-pulse rounded-card border border-border bg-card" />
            ))}
        </div>
    );
}

export function VocabularyRecommendations() {
    const query = useQuery({
        queryKey,
        queryFn: getVocabularyRecommendations,
        refetchOnMount: "always",
    });

    return (
        <div className="flex flex-col gap-6">
            <PageTitle
                title="Word cards"
                description="Build stronger vocabulary with a study plan tailored to your progress."
            />

            <Card className="overflow-hidden border-primary/20 bg-gradient-to-br from-primary-soft via-card to-card">
                <CardHeader className="gap-3">
                    <div className="flex items-center gap-2 text-primary">
                        <Sparkles className="size-5" aria-hidden />
                        <span className="text-xs font-semibold uppercase tracking-[0.16em]">Study agent</span>
                    </div>
                    <CardTitle className="text-xl">Your next cards to review</CardTitle>
                    <CardDescription className="max-w-2xl">
                        The agent looks at your review schedule and progress, then picks the most useful cards for your next study session.
                    </CardDescription>
                </CardHeader>
            </Card>

            {query.isPending ? <RecommendationSkeleton /> : query.isError ? (
                <Card>
                    <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
                        <Brain className="size-8 text-muted-foreground" aria-hidden />
                        <p className="text-sm text-muted-foreground">We couldn&apos;t load your recommendations.</p>
                        <Button type="button" variant="brand-outline" onClick={() => void query.refetch()}>
                            <RefreshCw aria-hidden /> Try again
                        </Button>
                    </CardContent>
                </Card>
            ) : query.data.items.length === 0 ? (
                <Card>
                    <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
                        <Bot className="size-8 text-muted-foreground" aria-hidden />
                        <p className="font-semibold">No cards to recommend yet</p>
                        <p className="max-w-md text-sm text-muted-foreground">
                            Save a few words from your lessons or Reading practice and the study agent will prepare your next review.
                        </p>
                    </CardContent>
                </Card>
            ) : (
                <div className="grid gap-4 md:grid-cols-3">
                    {query.data.items.map((card) => (
                        <Card key={card.cardId} className="border-border bg-card">
                            <CardHeader className="gap-3">
                                <div className="flex items-start justify-between gap-3">
                                    <CardTitle className="text-lg">{card.word}</CardTitle>
                                    <span className="rounded-pill bg-primary-soft px-2 py-1 text-[11px] font-semibold text-primary">
                                        Box {card.leitnerBox}
                                    </span>
                                </div>
                                <CardDescription className="line-clamp-3 leading-6">
                                    {card.contextSentence}
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="mt-auto flex flex-col gap-4">
                                {card.paraphrase && (
                                    <p className="text-sm text-foreground/80">{card.paraphrase}</p>
                                )}
                                <div className="rounded-lg bg-muted/50 px-3 py-2 text-xs leading-5 text-muted-foreground">
                                    <span className="font-semibold text-foreground">Why this card? </span>
                                    {card.reason}
                                </div>
                                <div className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
                                    <span>Review {formatDueDate(card.dueDate)}</span>
                                    <span className="font-semibold text-primary">
                                        {query.data.source === "agent" ? "Agent selected" : "Schedule selected"}
                                    </span>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
