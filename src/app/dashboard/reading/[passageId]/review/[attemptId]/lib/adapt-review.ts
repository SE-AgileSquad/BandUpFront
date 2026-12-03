import {
    READING_PATHS,
    TFNG_OPTIONS,
} from "@/app/dashboard/reading/_shared/constants/reading";
import type {
    ReviewPassage,
    ReviewPayload,
    ReviewQuestion,
} from "@/app/dashboard/reading/_shared/types";
import { REVIEW_COPY } from "../constants/review";
import type { ReviewModel, ReviewQuestionModel } from "../types";

function labelFor(type: string, value: string) {
    if (type !== "tfng") return value;
    const key = value.trim().toUpperCase().replaceAll("_", " ");
    return TFNG_OPTIONS.find((option) => option.value === key)?.label ?? value;
}

function validEvidence(question: ReviewQuestion, passageId: string | null, passages: ReviewPassage[]) {
    const passage = passages.find((item) => item.id === passageId);
    if (!passage) return [];

    return question.evidence.filter((item) => {
        const text = passage.paragraphs.find((paragraph) => paragraph.label === item.paragraph)?.text;
        return (
            text !== undefined &&
            Number.isInteger(item.start) &&
            Number.isInteger(item.end) &&
            item.start >= 0 &&
            item.end > item.start &&
            item.end <= text.length
        );
    });
}

function toModel(question: ReviewQuestion, passages: ReviewPassage[]): ReviewQuestionModel {
    const passageId = question.passageId ?? (passages.length === 1 ? passages[0].id : null);

    return {
        ...question,
        passageId,
        evidence: validEvidence(question, passageId, passages),
        typeLabel: REVIEW_COPY.typeLabels[question.type] ?? question.type.toUpperCase(),
        yourAnswer: question.submittedAnswer?.trim()
            ? labelFor(question.type, question.submittedAnswer)
            : null,
        correctLabels: question.correctAnswers.map((answer) => labelFor(question.type, answer)),
        notGivenCorrect:
            question.type === "tfng" &&
            question.correctAnswers.some((answer) => answer.trim().toUpperCase().replaceAll("_", " ") === "NOT GIVEN"),
    };
}

export function adaptReview(payload: ReviewPayload): ReviewModel {
    if (!payload.submitted) {
        return {
            kind: "locked",
            title: payload.title,
            savedCount: payload.savedCount,
            total: payload.total,
            returnHref: READING_PATHS.test(payload.passageId),
        };
    }

    const questions = [...payload.questions]
        .sort((a, b) => a.number - b.number)
        .map((question) => toModel(question, payload.passages));

    return {
        kind: "ready",
        title: payload.title,
        correct: payload.correct,
        total: payload.total,
        incomplete: questions.length < payload.total,
        passages: payload.passages,
        questions,
    };
}
