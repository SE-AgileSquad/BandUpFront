import { api } from "@/lib/axios";

export type VocabularyCardRecommendation = {
    cardId: string;
    word: string;
    contextSentence: string;
    paraphrase: string | null;
    dueDate: string;
    leitnerBox: number;
    reason: string;
};

export type VocabularyRecommendationsResponse = {
    items: VocabularyCardRecommendation[];
    source: "agent" | "fallback";
};

export async function getVocabularyRecommendations() {
    const { data } = await api.get<VocabularyRecommendationsResponse>("/api/vocabulary/recommendations");
    return data;
}
