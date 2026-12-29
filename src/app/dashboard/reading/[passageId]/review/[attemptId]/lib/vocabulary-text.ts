import type { ReadingVocabulary } from "@/app/dashboard/reading/_shared/types";

export type VocabularyTextPart = { text: string; word: ReadingVocabulary | undefined };

function escapeRegExp(value: string) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function vocabularyVariants(value: string) {
    const word = value.trim().toLocaleLowerCase();
    const variants = new Set([word]);
    if (!/^[a-z]+$/.test(word)) return [...variants];

    if (/(s|x|z|ch|sh|o)$/.test(word)) variants.add(`${word}es`);
    else if (/[^aeiou]y$/.test(word)) variants.add(`${word.slice(0, -1)}ies`);
    else variants.add(`${word}s`);

    variants.add(`${word}ing`);
    if (/[^aeiou]y$/.test(word)) variants.add(`${word.slice(0, -1)}ied`);
    else if (word.endsWith("e")) {
        variants.add(`${word}d`);
        variants.add(`${word.slice(0, -1)}ing`);
    } else variants.add(`${word}ed`);

    return [...variants];
}

export function splitVocabularyText(text: string, words: ReadingVocabulary[]): VocabularyTextPart[] {
    if (!words.length) return [{ text, word: undefined }];

    const wordMap = new Map<string, ReadingVocabulary>();
    for (const word of [...words].sort((a, b) => b.word.length - a.word.length)) {
        for (const variant of vocabularyVariants(word.word)) {
            if (!wordMap.has(variant)) wordMap.set(variant, word);
        }
    }
    const variants = [...wordMap.keys()].sort((a, b) => b.length - a.length);
    const pattern = new RegExp(`\\b(${variants.map(escapeRegExp).join("|")})\\b`, "gi");
    return text.split(pattern).map((part) => ({
        text: part,
        word: wordMap.get(part.toLocaleLowerCase()),
    }));
}
