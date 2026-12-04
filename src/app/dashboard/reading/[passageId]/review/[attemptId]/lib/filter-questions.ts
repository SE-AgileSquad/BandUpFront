import type { FilterKey, ReviewQuestionModel } from "../types";

export function filterQuestions(questions: ReviewQuestionModel[], filter: FilterKey) {
    return filter === "all" ? questions : questions.filter((question) => question.status === filter);
}