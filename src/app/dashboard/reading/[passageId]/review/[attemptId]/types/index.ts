import type { ReviewPassage, ReviewQuestion } from "@/app/dashboard/reading/_shared/types";

export type FilterKey = "all" | "incorrect" | "unanswered" | "correct";

export type ReviewQuestionModel = ReviewQuestion & {
    typeLabel: string;
    yourAnswer: string | null;
    correctLabels: string[];
    notGivenCorrect: boolean;
};

export type ReviewModel =
    | { kind: "locked"; title: string; savedCount: number; total: number; returnHref: string }
    | {
        kind: "ready";
        title: string;
        correct: number;
        total: number;
        incomplete: boolean;
        passages: ReviewPassage[];
        questions: ReviewQuestionModel[];
    };