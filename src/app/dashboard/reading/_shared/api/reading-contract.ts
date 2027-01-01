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

type ApiQuestionType = "TrueFalseNotGiven" | "SentenceCompletion" | "SingleChoice" | "ShortAnswer" | "MatchingHeadings";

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
    version: number;
    questions: {
        id: string; type: ApiQuestionType; prompt: string; sortOrder: number; relatedLessonId?: string | null;
        options?: { id: string; text: string }[]; wordLimit?: { maxWords: number; maxNumbers: number } | null;
        headingGroupId?: string; paragraphId?: string;
    }[];
    headingLayout?: { paragraphs: { id: string; start: number; length: number }[]; headingGroups: { id: string; instructions: string; headings: { id: string; text: string }[] }[] } | null;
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
    passage?: PassageDto;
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
        correctOptionId?: string | null;
        options?: { id: string; text: string }[];
        errorPattern?: string | null;
        misleadingSentence?: string | null;
        recommendation?: { lessonId: string; action: "Learn" | "Review"; reasonCode: string; isCompleted: boolean } | null;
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
    headingLayout?: PassageDto["headingLayout"];
    questionTypePerformance?: { questionType: ApiQuestionType; totalQuestions: number; correctCount: number; incorrectAnsweredCount: number; unansweredCount: number; accuracyPercent: number }[];
    errorPatterns?: { questionType: ApiQuestionType; pattern: string; count: number }[];
};

const questionLabels: Record<ApiQuestionType, string> = {
    TrueFalseNotGiven: "True, False or Not Given",
    SentenceCompletion: "Sentence completion",
    SingleChoice: "Single choice",
    ShortAnswer: "Short answer",
    MatchingHeadings: "Matching headings",
};

function uiQuestionType(type: ApiQuestionType) {
    return type === "TrueFalseNotGiven" ? "tfng" as const
        : type === "SingleChoice" ? "singleChoice" as const
        : type === "ShortAnswer" ? "shortAnswer" as const
        : type === "MatchingHeadings" ? "matchingHeadings" as const
        : "completion" as const;
}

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
    const body = content.body;
    const matchingParagraphs = new Map((content.headingLayout?.paragraphs ?? []).map((item) => [item.id, body.slice(item.start, item.start + item.length)]));
    const groups = new Map((content.headingLayout?.headingGroups ?? []).map((group) => [group.id, group]));
    const passage: Passage = {
        id: content.id,
        title: content.title,
        eyebrow: "Academic Reading",
        body,
        paragraphs: body.split(/\r?\n[ \t]*\r?\n/).filter((text) => text.trim()).map((text, index) => ({
            label: index < 26 ? String.fromCharCode(65 + index) : String(index + 1),
            text,
        })),
        questions: [...content.questions].sort((first, second) => first.sortOrder - second.sortOrder).map((question, index) => ({
            id: question.id,
            number: index + 1,
            type: uiQuestionType(question.type),
            groupLabel: questionLabels[question.type],
            prompt: question.prompt,
            options: question.options,
            wordLimit: question.wordLimit,
            paragraphText: question.paragraphId ? matchingParagraphs.get(question.paragraphId) : undefined,
            headings: question.headingGroupId ? groups.get(question.headingGroupId)?.headings : undefined,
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
            const type = uiQuestionType(question.type);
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
                errorPattern: question.errorPattern ?? null,
                misleadingSentence: question.misleadingSentence ?? null,
                recommendation: question.recommendation ? { action: question.recommendation.action, reasonCode: question.recommendation.reasonCode } : null,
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
