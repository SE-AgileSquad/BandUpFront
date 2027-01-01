"use client";

import { useCopy } from "@/i18n/language";
import type { Answers, Question } from "@/app/dashboard/reading/_shared/types";
import { Button } from "@/components/ui/button";
import { createTestCopy } from "../constants/test";
import { CompletionInput } from "./completion-input";
import { QuestionPalette } from "./question-palette";
import { TfngOptions } from "./tfng-options";

type QuestionPanelProps = {
    questions: Question[];
    currentIndex: number;
    answers: Answers;
    answeredCount: number;
    locked: boolean;
    onSelect: (index: number) => void;
    onAnswer: (questionId: string, value: string) => void;
    onClear: (questionId: string) => void;
    onPrev: () => void;
    onNext: () => void;
};

export function QuestionPanel({
    questions,
    currentIndex,
    answers,
    answeredCount,
    locked,
    onSelect,
    onAnswer,
    onClear,
    onPrev,
    onNext,
}: QuestionPanelProps) {
    const TEST_COPY = useCopy(createTestCopy);
    const question = questions[currentIndex];
    if (!question) return null;

    const value = answers[question.id] ?? "";
    const promptId = `question-prompt-${question.id}`;
    const lastIndex = questions.length - 1;

    return (
        <section
            aria-label={TEST_COPY.palette.label}
            className="flex flex-col gap-[14px] rounded-card border border-border bg-card p-6"
        >
            <QuestionPalette
                questions={questions}
                answers={answers}
                currentIndex={currentIndex}
                disabled={locked}
                onSelect={onSelect}
            />

            <p dir="ltr" lang="en" className="text-[13px] leading-[1.4] font-medium text-muted-foreground">
                {question.groupLabel}
            </p>
            <h2 dir="ltr" lang="en" id={promptId} className="text-[17px] leading-[24px] font-semibold">
                {question.number}. {question.prompt}
            </h2>

            {question.type === "tfng" ? (
                <TfngOptions
                    labelledBy={promptId}
                    value={value}
                    disabled={locked}
                    onChange={(next) => onAnswer(question.id, next)}
                />
            ) : question.type === "singleChoice" ? (
                <div role="radiogroup" aria-labelledby={promptId} className="grid gap-2">
                    {(question.options ?? []).map((option) => <label key={option.id} className="flex cursor-pointer items-start gap-3 rounded-field border border-field-border bg-field p-3">
                        <input type="radio" name={question.id} value={option.id} checked={value === option.id} disabled={locked} onChange={() => onAnswer(question.id, option.id)} />
                        <span>{option.text}</span>
                    </label>)}
                </div>
            ) : question.type === "matchingHeadings" ? (
                <div className="grid gap-3">
                    {question.paragraphText && <blockquote className="rounded-field bg-muted p-3 text-sm leading-6">{question.paragraphText}</blockquote>}
                    <div role="radiogroup" aria-labelledby={promptId} className="grid gap-2">
                        {(question.headings ?? []).map((heading, index) => <label key={heading.id} className="flex cursor-pointer items-start gap-3 rounded-field border border-field-border bg-field p-3">
                            <input type="radio" name={question.id} value={heading.id} checked={value === heading.id} disabled={locked} onChange={() => onAnswer(question.id, heading.id)} />
                            <span><b>{String.fromCharCode(65 + index)}.</b> {heading.text}</span>
                        </label>)}
                    </div>
                </div>
            ) : (
                <CompletionInput
                    value={value}
                    disabled={locked}
                    wordLimit={question.wordLimit}
                    onChange={(next) => onAnswer(question.id, next)}
                />
            )}

            <div className="flex items-center justify-between gap-2">
                <button
                    type="button"
                    disabled={locked || !value.trim()}
                    onClick={() => onClear(question.id)}
                    className="rounded-sm text-[14px] leading-[21px] font-semibold text-primary outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {TEST_COPY.actions.clear}
                </button>
                <div className="flex gap-2">
                    <Button
                        type="button"
                        variant="brand-outline"
                        size="default"
                        disabled={locked || currentIndex === 0}
                        onClick={onPrev}
                    >
                        {TEST_COPY.actions.previous}
                    </Button>
                    <Button
                        type="button"
                        variant="gradient"
                        size="default"
                        disabled={locked || currentIndex === lastIndex}
                        onClick={onNext}
                    >
                        {TEST_COPY.actions.next}
                    </Button>
                </div>
            </div>

            <div aria-live="polite" className="text-[12px] leading-[1.4] text-muted-foreground">
                {locked ? (
                    <p>{TEST_COPY.locked}</p>
                ) : <p>{TEST_COPY.saved(answeredCount)}</p>}
            </div>
        </section>
    );
}
