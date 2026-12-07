import type {
    Passage,
    PassageSummary,
    ResultPayload,
    ReviewEvidence,
    ReviewPayload,
    ReviewQuestion,
    StartAttemptResponse,
} from "../types";
import { env } from "@/config/env";

type ApiQuestionType = "TrueFalseNotGiven" | "SentenceCompletion";

export type PassageSummaryDto = {
    id: string;
    title: string;
    questionCount: number;
    photo?: { id: string; url: string; contentType: string; sizeBytes: number } | null;
};
export type PassageDto = {
    id: string;
    title: string;
    body: string;
    questions: { id: string; type: ApiQuestionType; prompt: string; sortOrder: number }[];
};

function passagePhotoUrl(url: string | undefined) {
    if (!url) return null;
    if (/^(?:https?:)?\/\//i.test(url) || !env.apiUrl) return url;
    try {
        return new URL(url, env.apiUrl).toString();
    } catch {
        return url;
    }
}
export type AttemptDto = {
    id: string;
    passageId: string;
    startedAt: string;
    expiresAt: string;
    serverNow: string;
    answers: { questionId: string; selectedAnswer: string }[];
};
export type AttemptSummaryDto = {
    passageId: string;
    attemptId: string;
    state: "InProgress" | "Completed";
    remainingSeconds: number | null;
    rawScore: number | null;
    totalQuestions: number | null;
};
export type AttemptResultDto = {
    attemptId: string;
    passageId: string;
    passageTitle: string;
    rawScore: number;
    totalQuestions: number;
    approxBand: number | null;
    submittedAt?: string;
    timeSpentSeconds?: number;
    durationSeconds?: number;
    questions: {
        questionId: string;
        type: ApiQuestionType;
        prompt: string;
        sortOrder: number;
        selectedAnswer: string | null;
        isCorrect: boolean;
        correctAnswer: string;
        explanation: string | null;
        evidenceSentence: string | null;
        unspecifiedPart: string | null;
        relatedLessonId: string | null;
        paraphrasePairs: { sourceSentence: string; equivalentSentence: string }[];
    vocabulary?: {
        id: string;
        word: string;
        paraphrase: string | null;
        contextSentence: string;
        isActive: boolean;
        isSaved?: boolean;
        cardId?: string | null;
    }[];
    }[];
    passageBody: string;
    passageVersion: number;
};

const questionLabels: Record<ApiQuestionType, string> = {
    TrueFalseNotGiven: "True, False or Not Given",
    SentenceCompletion: "Sentence completion",
};

export function toPassageSummary(
    passage: PassageSummaryDto,
    attempt: AttemptSummaryDto | undefined,
    receivedAt: number,
): PassageSummary {
    const row: PassageSummary = {
        id: passage.id,
        title: passage.title,
        imageUrl: passagePhotoUrl(passage.photo?.url),
        questionCount: passage.questionCount,
        durationMinutes: 20,
        status: "new",
    };

    if (attempt?.state === "Completed") {
        row.status = "completed";
        row.lastAttemptId = attempt.attemptId;
        if (attempt.rawScore !== null && attempt.totalQuestions !== null) {
            row.lastResult = { correct: attempt.rawScore, total: attempt.totalQuestions };
        }
    } else if (attempt?.state === "InProgress" && attempt.remainingSeconds != null) {
        row.status = "in_progress";
        row.activeAttempt = {
            endsAt: new Date(receivedAt + attempt.remainingSeconds * 1000).toISOString(),
            serverNow: new Date(receivedAt).toISOString(),
        };
    }

    return row;
}

export function toStartedAttempt(attempt: AttemptDto, content: PassageDto): StartAttemptResponse {
    const questionTypes = new Map(content.questions.map(({ id, type }) => [id, type]));
    const passage: Passage = {
        id: content.id,
        title: content.title,
        eyebrow: "Academic Reading",
        paragraphs: content.body.trim().split(/\r?\n[ \t]*\r?\n/).filter((text) => text.trim()).map((text, index) => ({
            label: index < 26 ? String.fromCharCode(65 + index) : String(index + 1),
            text: text.trim(),
        })),
        questions: [...content.questions].sort((first, second) => first.sortOrder - second.sortOrder).map((question, index) => ({
            id: question.id,
            number: index + 1,
            type: question.type === "TrueFalseNotGiven" ? "tfng" : "completion",
            groupLabel: questionLabels[question.type],
            prompt: question.prompt,
        })),
    };

    return {
        attempt: {
            id: attempt.id,
            passageId: attempt.passageId,
            startedAt: attempt.startedAt,
            endsAt: attempt.expiresAt,
            serverNow: attempt.serverNow,
        },
        passage,
        savedAnswers: Object.fromEntries(attempt.answers.map(({ questionId, selectedAnswer }) => [
            questionId,
            questionTypes.get(questionId) === "TrueFalseNotGiven"
                ? selectedAnswer.trim().toUpperCase()
                : selectedAnswer,
        ])),
    };
}

export function toResult(result: AttemptResultDto): ResultPayload {
    const breakdown = new Map<ApiQuestionType, ResultPayload["breakdown"][number]>();
    for (const question of result.questions) {
        const item = breakdown.get(question.type) ?? { label: questionLabels[question.type], total: 0, correct: 0 };
        item.total += 1;
        if (question.isCorrect) item.correct += 1;
        breakdown.set(question.type, item);
    }

    return {
        attemptId: result.attemptId,
        passageId: result.passageId,
        title: result.passageTitle,
        correct: result.rawScore,
        total: result.totalQuestions,
        band: result.approxBand,
        answered: result.questions.filter((question) => question.selectedAnswer?.trim()).length,
        breakdown: [...breakdown.values()],
    };
}

function toParagraphs(body: string) {
    return body
        .trim()
        .split(/\r?\n[ \t]*\r?\n/)
        .filter((text) => text.trim())
        .map((text, index) => ({
            label: index < 26 ? String.fromCharCode(65 + index) : String(index + 1),
            text: text.trim(),
        }));
}

function evidenceForSentence(sentence: string | null, paragraphs: ReturnType<typeof toParagraphs>): ReviewEvidence[] {
    const quote = sentence?.trim();
    if (!quote) return [];

    const evidence: ReviewEvidence[] = [];
    for (const paragraph of paragraphs) {
        const start = paragraph.text.indexOf(quote);
        if (start !== -1) evidence.push({ paragraph: paragraph.label, start, end: start + quote.length });
    }
    return evidence;
}

export function toReview(result: AttemptResultDto): ReviewPayload {
    const paragraphs = toParagraphs(result.passageBody);
    const questions: ReviewQuestion[] = [...result.questions]
        .sort((first, second) => first.sortOrder - second.sortOrder)
        .map((question, index): ReviewQuestion => {
            const submittedAnswer = question.selectedAnswer?.trim() || null;
            const type = question.type === "TrueFalseNotGiven" ? "tfng" : "completion";
            return {
                id: question.questionId,
                number: index + 1,
                type,
                prompt: question.prompt,
                passageId: result.passageId,
                status: !submittedAnswer ? "unanswered" : question.isCorrect ? "correct" : "incorrect",
                submittedAnswer,
                correctAnswers: question.correctAnswer ? [question.correctAnswer] : [],
                explanation: question.explanation,
                evidence: evidenceForSentence(question.evidenceSentence, paragraphs),
                paraphrases: question.paraphrasePairs.map((pair) => ({
                    passage: pair.sourceSentence,
                    question: pair.equivalentSentence,
                })),
                vocabulary: question.vocabulary ?? [],
                lesson: question.relatedLessonId
                    ? {
                        title: "Related lesson",
                        href: `/dashboard/lessons?lessonId=${encodeURIComponent(question.relatedLessonId)}`,
                    }
                    : null,
                unspecifiedPart: question.unspecifiedPart,
            };
        });

    return {
        submitted: true,
        attemptId: result.attemptId,
        passageId: result.passageId,
        title: result.passageTitle,
        correct: result.rawScore,
        total: result.totalQuestions,
        passages: [{
            id: result.passageId,
            title: result.passageTitle,
            eyebrow: "Academic Reading",
            paragraphs,
        }],
        questions,
    };
}
