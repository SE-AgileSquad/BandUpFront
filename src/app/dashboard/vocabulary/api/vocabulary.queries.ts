"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { vocabularyClient } from "./index";
import type { AddVocabularyCardInput } from "./vocabulary.api";

export const vocabularyQueryKeys = {
    cards: ["vocabulary", "cards"] as const,
};

export function useVocabularyCardsQuery(enabled = true) {
    return useQuery({
        queryKey: vocabularyQueryKeys.cards,
        queryFn: () => vocabularyClient.listCards(),
        enabled,
        staleTime: 30_000,
    });
}

export function useAddVocabularyCardMutation() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (input: AddVocabularyCardInput) => vocabularyClient.addCard(input),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: vocabularyQueryKeys.cards }),
    });
}

export function useDeleteVocabularyCardMutation() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (cardId: string) => vocabularyClient.deleteCard(cardId),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: vocabularyQueryKeys.cards }),
    });
}
