import { api } from "@/lib/axios";

export type LessonQuestionType = "TrueFalseNotGiven" | "SentenceCompletion";

export type LessonPhoto = {
    id: string;
    url: string;
    contentType: string;
    sizeBytes: number;
};

export type LessonListItem = {
    id: string;
    title: string;
    questionType: LessonQuestionType;
    sortOrder: number;
    photo: LessonPhoto | null;
    completedAt: string | null;
    isCompleted: boolean;
};

export type LessonsPage = {
    items: LessonListItem[];
    page: number;
    pageSize: number;
    totalCount: number;
};

export type LessonExample = {
    evidenceSentence: string;
    paraphrase: string;
    sortOrder: number;
};

export type Lesson = LessonListItem & {
    body: string;
    examples: LessonExample[];
    hasPracticeExercises: boolean;
};

export type LessonCompletion = {
    lessonId: string;
    completedAt: string;
};

const lessonsPath = "/api/lessons";

export const lessonsApi = {
    async list(questionType: LessonQuestionType | undefined, page: number, pageSize: number) {
        const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
        if (questionType) params.set("questionType", questionType);
        const { data } = await api.get<LessonsPage>(`${lessonsPath}?${params.toString()}`);
        return data;
    },

    async get(lessonId: string) {
        const { data } = await api.get<Lesson>(`${lessonsPath}/${encodeURIComponent(lessonId)}`);
        return data;
    },

    async getPhoto(lessonId: string) {
        const { data } = await api.get<string>(`${lessonsPath}/${encodeURIComponent(lessonId)}/photo`);
        return data;
    },

    async complete(lessonId: string) {
        const { data } = await api.put<LessonCompletion>(
            `${lessonsPath}/${encodeURIComponent(lessonId)}/completion`,
            {},
        );
        return data;
    },
};
