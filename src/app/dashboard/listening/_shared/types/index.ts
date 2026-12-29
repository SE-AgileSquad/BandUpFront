export type ListeningQuestionType = "SingleChoice" | "SentenceCompletion";
export type ListeningAttemptStatus = "Ready" | "InProgress" | "Submitted";
export type ListeningOutcome = "Correct" | "Incorrect" | "Unanswered";

export type ListeningOption = { id: string; text: string };
export type ListeningWordLimit = { maxWords: number; maxNumbers: number };

export type ListeningQuestion =
    | {
        answerSlotId: string;
        number: number;
        type: "SingleChoice";
        prompt: string;
        options: ListeningOption[];
        wordLimit: null;
        instruction: string;
    }
    | {
        answerSlotId: string;
        number: number;
        type: "SentenceCompletion";
        prompt: string;
        options: [];
        wordLimit: ListeningWordLimit;
        instruction: string;
    };

export type ListeningRecordingSummary = {
    recordingId: string;
    recordingVersionId: string;
    title: string;
    part: number;
    coverImageId: string | null;
    coverImageUrl?: string | null;
    durationMs: number;
    questionCount: number;
};

export type ListeningRecording = ListeningRecordingSummary & {
    version: number;
    context: string | null;
    status?: "Published" | "Archived";
    publishedAt?: string;
    audio?: {
        audioAssetId: string;
        contentType: string;
        sizeBytes: number;
        durationMs: number;
        status: "Ready" | "Processing" | "Failed";
    };
    questions: ListeningQuestion[];
};

export type ListeningSavedAnswer = {
    answerSlotId: string;
    selectedOptionId: string | null;
    text: string | null;
};

export type ListeningAttempt = {
    attemptId: string;
    recordingId: string;
    recordingVersionId: string;
    coverImageId?: string | null;
    coverImageUrl?: string | null;
    title: string;
    part: number;
    context: string | null;
    durationMs: number;
    status: ListeningAttemptStatus;
    preparedAt?: string;
    startedAt: string | null;
    deadlineAt: string | null;
    serverNow: string;
    remainingMs?: number | null;
    playbackPositionMs?: number;
    isExpired?: boolean;
    questions: ListeningQuestion[];
    answers: ListeningSavedAnswer[];
};

export type ListeningHistoryItem = {
    attemptId: string;
    recordingId: string;
    recordingVersionId: string;
    title: string;
    part: number;
    status: ListeningAttemptStatus;
    isExpired: boolean;
    answeredCount: number;
    rawScore: number | null;
    totalQuestions: number;
    durationMs?: number;
    preparedAt?: string;
    startedAt: string | null;
    deadlineAt?: string | null;
    submittedAt: string | null;
    submissionReason?: "Manual" | "Deadline" | null;
};

export type ListeningPage<T> = {
    items: T[];
    page: number;
    pageSize: number;
    totalCount: number;
};

export type ListeningResult = {
    attemptId: string;
    recordingVersionId: string;
    status: "Submitted";
    rawScore: number;
    totalQuestions: number;
    correctCount: number;
    incorrectCount: number;
    unansweredCount: number;
    submittedAt: string;
    submissionReason: "Manual" | "Deadline";
    questionTypeBreakdown: {
        singleChoice: { correctCount: number; totalQuestions: number };
        sentenceCompletion: { correctCount: number; totalQuestions: number };
    } | null;
};

export type ListeningTranscriptSegment = {
    id: string;
    order: number;
    text: string;
    startMs: number;
    endMs: number;
};

export type ListeningReviewQuestion = ListeningQuestion & {
    selectedOptionId: string | null;
    submittedText: string | null;
    correctOptionId: string | null;
    acceptedAnswers: string[];
    canonicalAnswer?: string | null;
    outcome: ListeningOutcome;
    explanation: string;
    evidence: {
        startMs: number;
        endMs: number;
        transcriptSegmentIds: string[];
    };
};

export type ListeningReview = {
    attemptId: string;
    recordingVersionId?: string;
    recordingId?: string;
    version?: number;
    context?: string | null;
    recordingTitle: string;
    part: number;
    durationMs: number;
    rawScore: number;
    totalQuestions: number;
    correctCount: number;
    incorrectCount: number;
    unansweredCount: number;
    transcript: ListeningTranscriptSegment[];
    questions: ListeningReviewQuestion[];
};

export type ListeningApi = {
    listRecordings: (page: number, part?: number) => Promise<ListeningPage<ListeningRecordingSummary>>;
    getRecording: (versionId: string) => Promise<ListeningRecording>;
    prepareAttempt: (recordingVersionId: string) => Promise<{ attemptId: string }>;
    getAttempt: (attemptId: string) => Promise<ListeningAttempt>;
    checkAudio: (attemptId: string) => Promise<{ contentType?: string; contentLength: number }>;
    startAttempt: (attemptId: string) => Promise<void>;
    updateAnswer: (attemptId: string, answerSlotId: string, answer: { selectedOptionId: string | null; text: string | null }) => Promise<void>;
    waitForAnswerWrites: (attemptId: string) => Promise<void>;
    submitAttempt: (attemptId: string) => Promise<ListeningResult>;
    getResult: (attemptId: string) => Promise<ListeningResult>;
    getReview: (attemptId: string) => Promise<ListeningReview>;
    listAttempts: (page: number, pageSize: number) => Promise<ListeningPage<ListeningHistoryItem>>;
};
