"use client";

import { useId } from "react";
import { useTranslate } from "@/i18n/language";
import type { ListeningQuestion } from "../_shared/types";

type Answer = { selectedOptionId: string | null; text: string | null };
type ListeningQuestionProps = {
    question: ListeningQuestion;
    value: Answer;
    disabled: boolean;
    onChange: (answer: Answer) => void;
};

function formatWordLimit(maxWords: number, maxNumbers: number, t: ReturnType<typeof useTranslate>) {
    const limits: string[] = [];
    if (maxWords > 0) limits.push(`${maxWords} ${t(maxWords === 1 ? "word" : "words")}`);
    if (maxNumbers > 0) limits.push(`${maxNumbers} ${t(maxNumbers === 1 ? "number" : "numbers")}`);
    return t("Use no more than {0}.", limits.join(` ${t("and")} `));
}

export function ListeningQuestionCard({ question, value, disabled, onChange }: ListeningQuestionProps) {
    const t = useTranslate();
    const id = useId();

    return (
        <section id={`question-${question.number}`} aria-labelledby={`${id}-prompt`} className="scroll-mt-[180px] rounded-card border border-border bg-card p-5 sm:scroll-mt-[136px] sm:p-6">
            <p className="text-xs font-semibold tracking-wide text-primary uppercase">
                {t("Question {0}", question.number)} · {question.type === "SingleChoice" ? t("Choose one answer") : t("Sentence completion")}
            </p>
            <h2 id={`${id}-prompt`} className="mt-2 text-base leading-6 font-semibold text-foreground">{question.prompt}</h2>
            {question.type === "SingleChoice" ? (
                <fieldset className="mt-4 flex flex-col gap-2">
                    <legend className="sr-only">{t("Choose one answer")}</legend>
                    {question.options.map((option) => (
                        <label key={option.id} className="flex cursor-pointer items-start gap-3 rounded-nav border border-border px-4 py-3 text-sm outline-none transition-colors has-checked:border-primary has-checked:bg-primary-soft focus-within:ring-2 focus-within:ring-ring">
                            <input
                                type="radio"
                                name={`answer-${question.answerSlotId}`}
                                value={option.id}
                                checked={value.selectedOptionId === option.id}
                                disabled={disabled}
                                onChange={() => onChange({ selectedOptionId: option.id, text: null })}
                                className="mt-0.5 accent-primary"
                            />
                            <span>{option.text}</span>
                        </label>
                    ))}
                </fieldset>
            ) : (
                <div className="mt-4 flex flex-col gap-2">
                    <label htmlFor={id} className="text-sm font-medium text-foreground">{t("Your answer")}</label>
                    <input
                        id={id}
                        dir="auto"
                        type="text"
                        autoComplete="off"
                        value={value.text ?? ""}
                        disabled={disabled}
                        onChange={(event) => onChange({ selectedOptionId: null, text: event.target.value })}
                        className="h-11 rounded-field border border-field-border bg-field px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
                    />
                    <p className="text-xs text-muted-foreground">
                        {formatWordLimit(question.wordLimit.maxWords, question.wordLimit.maxNumbers, t)} {t("Spelling and punctuation are graded as entered.")}
                    </p>
                </div>
            )}
            {(value.selectedOptionId || value.text?.trim()) && (
                <button
                    type="button"
                    disabled={disabled}
                    onClick={() => onChange({ selectedOptionId: null, text: null })}
                    className="mt-4 rounded-sm text-sm font-semibold text-primary outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
                >
                    {t("Clear answer")}
                </button>
            )}
        </section>
    );
}
