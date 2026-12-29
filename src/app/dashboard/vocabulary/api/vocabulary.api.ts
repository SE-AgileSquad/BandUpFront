import { api } from "@/lib/axios";

export type SavedVocabularyCard = {
    id: string;
    vocabularyId: string | null;
    reviewId: string;
    word: string;
    contextSentence: string;
    paraphrase: string | null;
    meaning?: string | null;
    sourceQuestionId: string | null;
    createdAt: string;
    dueDate: string;
    leitnerBox: number;
    streakCorrect: number;
    mockSource?: { passageId: string; title: string; imageUrl: string | null };
};

export type AddVocabularyCardInput = {
    vocabularyId: string;
    sourceQuestionId?: string;
    mockSource?: { passageId: string; title: string; imageUrl: string | null };
};
export type AddedVocabularyCard = {
    id: string;
    vocabularyId: string;
    reviewId: string;
    dueDate: string;
};

export const vocabularyApi = {
    async listCards() {
        const { data } = await api.get<{ items: SavedVocabularyCard[] }>(
            "/api/vocabulary/cards?page=1&pageSize=100",
        );
        return data.items;
    },
    async addCard(input: AddVocabularyCardInput): Promise<AddedVocabularyCard> {
        const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
        const { vocabularyId, sourceQuestionId } = input;
        const { data } = await api.post<AddedVocabularyCard>("/api/vocabulary/cards", {
            vocabularyId,
            ...(sourceQuestionId ? { sourceQuestionId } : {}),
        }, {
            params: { timeZone },
        });
        return data;
    },
    async deleteCard(cardId: string) {
        await api.delete(`/api/vocabulary/cards/${encodeURIComponent(cardId)}`, { data: {} });
    },
};
