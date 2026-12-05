import type { AddVocabularyCardInput, AddedVocabularyCard, SavedVocabularyCard } from "./vocabulary.api";

const STORAGE_KEY = "bandup:mock:vocabulary-cards:v1";
let memory: SavedVocabularyCard[] | null = null;

function demoCards(): SavedVocabularyCard[] {
    const now = new Date().toISOString();
    const tomorrow = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);
    return [
        { id: "mock-card-ephemeral", vocabularyId: "mock-vocab-ephemeral", reviewId: "mock-review-ephemeral", word: "ephemeral", contextSentence: "The calm after the storm was ephemeral, lasting only a few minutes.", meaning: "lasting for a brief time", paraphrase: "short-lived", sourceQuestionId: null, createdAt: now, dueDate: tomorrow, leitnerBox: 1, streakCorrect: 0 },
        { id: "mock-card-resilient", vocabularyId: "mock-vocab-resilient", reviewId: "mock-review-resilient", word: "resilient", contextSentence: "The resilient plants recovered quickly after the long dry season.", meaning: "able to recover quickly from difficulty", paraphrase: "tough; quick to recover", sourceQuestionId: null, createdAt: now, dueDate: tomorrow, leitnerBox: 2, streakCorrect: 1 },
        { id: "mock-card-meticulous", vocabularyId: "mock-vocab-meticulous", reviewId: "mock-review-meticulous", word: "meticulous", contextSentence: "She kept meticulous notes during the field study.", meaning: "very careful and precise", paraphrase: "thorough; attentive to detail", sourceQuestionId: null, createdAt: now, dueDate: tomorrow, leitnerBox: 3, streakCorrect: 2 },
    ];
}

function readCards(): SavedVocabularyCard[] {
    try {
        const stored = window.localStorage.getItem(STORAGE_KEY);
        if (stored) return JSON.parse(stored) as SavedVocabularyCard[];
    } catch {
        // Use the in-memory copy when local storage is unavailable.
    }
    if (!memory) {
        memory = demoCards();
        return memory;
    }
    return memory;
}

function writeCards(cards: SavedVocabularyCard[]) {
    memory = cards;
    try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
    } catch {
        // The mock still works for the current page session.
    }
}

export const vocabularyMockApi = {
    async listCards() {
        return readCards();
    },
    async addCard(input: AddVocabularyCardInput): Promise<AddedVocabularyCard> {
        const current = readCards();
        const duplicate = current.find((card) => card.vocabularyId === input.vocabularyId);
        if (duplicate) return {
            id: duplicate.id,
            vocabularyId: input.vocabularyId,
            reviewId: duplicate.reviewId,
            dueDate: duplicate.dueDate,
        };

        const card: SavedVocabularyCard = {
            id: `mock-card-${input.vocabularyId}`,
            vocabularyId: input.vocabularyId,
            reviewId: `mock-review-${input.vocabularyId}`,
            word: input.vocabularyId === "mock-vocab-forage" ? "forage" : input.vocabularyId === "mock-vocab-pollinator" ? "pollinator" : input.vocabularyId === "mock-vocab-farmland" ? "farmland" : "New reading word",
            contextSentence: input.vocabularyId === "mock-vocab-farmland"
                ? "Farmland always produces more honey than city hives."
                : input.vocabularyId === "mock-vocab-forage"
                ? "A city colony often finds nectar within a few hundred metres of its hive."
                : input.vocabularyId === "mock-vocab-pollinator"
                    ? "Wild pollinators such as solitary bees may have less to eat."
                    : "A word selected from your reading review.",
            paraphrase: input.vocabularyId === "mock-vocab-farmland"
                ? "land used for growing crops or raising animals"
                : input.vocabularyId === "mock-vocab-forage"
                ? "search widely for food"
                : input.vocabularyId === "mock-vocab-pollinator"
                    ? "an animal that carries pollen between flowers"
                    : null,
            sourceQuestionId: input.sourceQuestionId ?? null,
            mockSource: input.mockSource,
            createdAt: new Date().toISOString(),
            dueDate: new Date(Date.now() + 86_400_000).toISOString().slice(0, 10),
            leitnerBox: 1,
            streakCorrect: 0,
        };
        const updated = [...current, card];
        writeCards(updated);
        return { id: card.id, vocabularyId: input.vocabularyId, reviewId: card.reviewId, dueDate: card.dueDate };
    },
    async deleteCard(cardId: string) {
        writeCards(readCards().filter((card) => card.id !== cardId));
    },
};
