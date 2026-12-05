export type WidgetState = "Ready" | "Empty" | "Unavailable";

export type DashboardContext = {
  generatedAt: string;
  timeZone: string;
  today: string;
};

export type DashboardWidget<T> = {
  state: WidgetState;
  data: T | null;
  reasonCode?: string;
};

export type DashboardActionKind =
  | "StartLesson"
  | "StartReading"
  | "ResumeReading"
  | "ReviewReadingResult"
  | "ReviewVocabulary"
  | "ReviewParaphrases"
  | "PracticeMistakes";

export type LessonRecommendation = {
  lessonId: string;
  questionType: "TrueFalseNotGiven" | "SentenceCompletion";
  errorPattern?: string | null;
  action: "Learn" | "Review";
  reasonCode: string;
  isCompleted: boolean;
};

export type DashboardSummary = {
  context: DashboardContext;
  learner: { id: string; displayName: string };
  writingCredits: { balance: number };
  completedReadingAttempts: number;
  completedLessons: number;
  experienceState: "NewLearner" | "Active";
  capabilities: {
    lessonProgressTracking: boolean;
    reviewHistory: boolean;
    studyTimeTracking: boolean;
    paraphraseReviews: boolean;
    writingSubmissionEnabled: boolean;
    reviewSummary: boolean;
  };
  nextActions: Array<{
    kind: DashboardActionKind;
    title: string;
    resourceId?: string;
    recommendation?: LessonRecommendation;
  }>;
  suggestedLesson: null | {
    lessonId: string;
    title: string;
    reason: "Starter" | "ReadingMistakes";
    questionType?: "TrueFalseNotGiven" | "SentenceCompletion";
    recommendation?: LessonRecommendation;
  };
  mistakesNeedingPracticeCount: number;
};

export type ReadingAccuracyResponse = {
  context: DashboardContext;
  period: { startDate: string; endDateExclusive: string };
  readingAccuracy: DashboardWidget<{
    correctAnswers: number;
    totalQuestions: number;
    accuracyPercent: number;
    byQuestionType: Array<{
      questionType: "TrueFalseNotGiven" | "SentenceCompletion";
      correctAnswers: number;
      totalQuestions: number;
      accuracyPercent: number | null;
    }>;
  }>;
};

export type ReadingTrendResponse = {
  context: DashboardContext;
  period: { startDate: string; endDateExclusive: string };
  readingTrend: DashboardWidget<{
    latestAttemptId: string;
    latestSubmittedAt: string;
    latestEstimatedBand: number;
    points: Array<{ weekStart: string; estimatedBand: number | null; attemptId: string | null }>;
    scoreLabel: "estimated";
  }>;
};

export type LatestReadingResponse = {
  context: DashboardContext;
  latestReading: DashboardWidget<{
    attemptId: string;
    passageId: string;
    passageTitle: string;
    submittedAt: string;
    rawScore: number;
    totalQuestions: number;
    estimatedBand: number | null;
    mistakes: Array<{ questionId: string; type: string; prompt: string }>;
    scoreLabel?: "estimated";
  }>;
};

export type LatestWritingResponse = {
  context: DashboardContext;
  latestWriting: DashboardWidget<{
    latestSubmission: {
      submissionId: string;
      promptId: string;
      title: string;
      status: string;
      submittedAt: string;
      completedAt?: string;
    };
    latestSuccessfulFeedback: null | {
      submissionId: string;
      title: string;
      completedAt: string;
      estimatedOverallBand: number;
      criteria: { tr: number; cc: number; lr: number; gra: number };
      scoreLabel: "estimated";
    };
  }>;
};

export type ReviewsResponse = {
  context: DashboardContext;
  period: { startDate: string; endDateExclusive: string };
  reviews: DashboardWidget<{
    dueCount: number;
    dueVocabularyCount: number;
    dueParaphraseCount: number;
    totalDueCount: number;
    reviewedThisWeek: number;
    previewItems: Array<{ reviewId: string; word: string; paraphrase: string | null; dueDate: string }>;
  }>;
};

export type StudyTimeResponse = {
  context: DashboardContext;
  period: { startDate: string; endDateExclusive: string };
  studyTime: DashboardWidget<{
    totalSeconds: number;
    days: Array<{ date: string; seconds: number }>;
  }>;
};

export type DueReviewsResponse = {
  items: Array<{
    id: string;
    vocabCardId: string;
    vocabularyId: string;
    word: string;
    contextSentence: string;
    paraphrase: string;
    dueDate: string;
    leitnerBox: number;
  }>;
  page: number;
  pageSize: number;
  totalCount: number;
};
