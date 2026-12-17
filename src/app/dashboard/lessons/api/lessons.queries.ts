"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { lessonsApi, type Lesson, type LessonQuestionType } from "./lessons.api";

const LIST_KEY = ["lessons", "list"] as const;

export const lessonQueryKeys = {
    lists: LIST_KEY,
    list: (questionType: LessonQuestionType | undefined, page: number) =>
        [...LIST_KEY, { questionType: questionType ?? "all", page }] as const,
    detail: (lessonId: string) => ["lessons", "detail", lessonId] as const,
    photo: (lessonId: string) => ["lessons", "photo", lessonId] as const,
};

export function useLessonsQuery(questionType: LessonQuestionType | undefined, page: number) {
    return useQuery({
        queryKey: lessonQueryKeys.list(questionType, page),
        queryFn: () => lessonsApi.list(questionType, page, 20),
        refetchOnMount: "always",
    });
}

export function useLessonQuery(lessonId: string | null) {
    return useQuery({
        queryKey: lessonQueryKeys.detail(lessonId ?? ""),
        queryFn: () => lessonsApi.get(lessonId!),
        enabled: Boolean(lessonId),
    });
}

export function useLessonPhotoQuery(lessonId: string, enabled: boolean) {
    return useQuery({
        queryKey: lessonQueryKeys.photo(lessonId),
        queryFn: () => lessonsApi.getPhoto(lessonId),
        enabled,
        retry: false,
    });
}

export function useCompleteLessonMutation(lessonId: string) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationKey: ["lessons", "complete", lessonId],
        mutationFn: () => lessonsApi.complete(lessonId),
        onSuccess: (completion) => {
            queryClient.setQueryData<Lesson>(lessonQueryKeys.detail(lessonId), (lesson) =>
                lesson && typeof lesson === "object"
                    ? { ...lesson, isCompleted: true, completedAt: completion.completedAt }
                    : lesson,
            );
            void queryClient.invalidateQueries({ queryKey: lessonQueryKeys.lists });
        },
    });
}
