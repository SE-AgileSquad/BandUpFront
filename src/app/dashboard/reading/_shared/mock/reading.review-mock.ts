import { DASHBOARD_ROUTES } from "@/constants/routes";
import type {
    ReviewEvidence,
    ReviewParaphrase,
    ReviewPassage,
    ReviewPayload,
    ReviewQuestion,
    ReviewStatus,
    ReadingVocabulary,
} from "../types";
import { DEMO_ANSWER_KEY, DEMO_QUESTIONS, STATEMENTS, buildPassage } from "./reading.mock-data";

export const MULTI_PASSAGE_ATTEMPT_ID = "mock-attempt-multi";

const LESSON = { title: "Not Given vs False", href: DASHBOARD_ROUTES.LESSONS };

const MOCK_READING_WORDS: Record<string, ReadingVocabulary[]> = {
    q2: [{
        id: "mock-vocab-forage",
        word: "forage",
        paraphrase: "search widely for food",
        contextSentence: "A city colony often finds nectar within a few hundred metres of its hive.",
        isActive: true,
    }],
    q3: [{
        id: "mock-vocab-farmland",
        word: "farmland",
        paraphrase: "land used for growing crops or raising animals",
        contextSentence: "Farmland always produces more honey than city hives.",
        isActive: true,
    }],
    q7: [{
        id: "mock-vocab-pollinator",
        word: "pollinator",
        paraphrase: "an animal that carries pollen between flowers",
        contextSentence: "Wild pollinators such as solitary bees may have less to eat.",
        isActive: true,
    }],
};

type Detail = {
    paragraph?: string;
    quote?: string;
    explanation?: string;
    paraphrases?: ReviewParaphrase[];
};

const DETAILS: Record<string, Detail> = {
    q1: {
        paragraph: "A",
        quote: "across Europe, North America and Asia",
        explanation: "Paragraph A lists Europe, North America and Asia, so it isn’t limited to Europe.",
    },
    q2: {
        paragraph: "A",
        quote: "often finds nectar within a few hundred metres of its hive",
        explanation: "Paragraph A says a city colony often finds nectar within a few hundred metres.",
        paraphrases: [
            { passage: "finds nectar within a few hundred metres", question: "find nectar close to their hives" },
        ],
    },
    q3: {
        paragraph: "A",
        quote: "Some beekeepers report that their city colonies produce more honey than those they once kept in farmland",
        explanation: "“Always” is too strong: some keepers report that city colonies produced more honey than farmland ones.",
    },
    q4: { paragraph: "B", quote: "researchers continue to study whether these end up in the honey" },
    q5: { explanation: "The passage doesn’t mention rules about hives near schools." },
    q6: {
        paragraph: "B",
        quote: "a handful of cities limit the number of hives per street",
        explanation: "Paragraph B says a handful of cities limit hives per street.",
        paraphrases: [
            { passage: "limit the number of hives per street", question: "restrict how many hives may be kept on one street" },
        ],
    },
    q7: {
        paragraph: "B",
        quote: "when thousands of managed honeybees compete for the same flowers, wild pollinators such as solitary bees may have less to eat",
        explanation: "Paragraph B warns that managed honeybees can leave wild pollinators with less food.",
    },
    q8: {
        paragraph: "B",
        quote: "several conservation groups now encourage city dwellers to plant flowers rather than to add hives",
        explanation: "Conservation groups recommend planting flowers, not adding hives.",
    },
    q9: { explanation: "The passage doesn’t say whether school hives have changed the number of swarms." },
    q10: {
        explanation: "Paragraph C advises helping at an established apiary for a season before buying bees.",
    },
};

function evidenceFor(passage: ReviewPassage, label: string, quote: string): ReviewEvidence[] {
    const text = passage.paragraphs.find((paragraph) => paragraph.label === label)?.text ?? "";
    const start = text.indexOf(quote);
    return start === -1 ? [] : [{ paragraph: label, start, end: start + quote.length }];
}

function statusOf(correct: string, given: string): ReviewStatus {
    if (!given) return "unanswered";
    return given === correct ? "correct" : "incorrect";
}

export function buildSubmittedReview(input: {
    attemptId: string;
    passageId: string;
    title: string;
    answers: Record<string, string>;
}): ReviewPayload {
    const source = buildPassage(input.passageId);
    if (!source) throw new Error("Unknown mock passage");

    const passage: ReviewPassage = {
        id: source.id,
        title: source.title,
        eyebrow: source.eyebrow,
        paragraphs: source.paragraphs,
    };

    const questions = STATEMENTS.map((statement, index): ReviewQuestion => {
        const id = `q${index + 1}`;
        const detail = DETAILS[id] ?? {};
        const storedAnswer = (input.answers[id] ?? "").trim().toUpperCase();
        const given = storedAnswer === "NOT_GIVEN" ? "NOT GIVEN" : storedAnswer;
        const status = statusOf(statement.answer, given);

        return {
            id,
            number: index + 1,
            type: "tfng",
            prompt: statement.prompt,
            passageId: passage.id,
            status,
            submittedAnswer: given || null,
            correctAnswers: [statement.answer],
            explanation: detail.explanation ?? null,
            evidence: detail.quote ? evidenceFor(passage, detail.paragraph ?? "A", detail.quote) : [],
            paraphrases: detail.paraphrases ?? [],
            vocabulary: MOCK_READING_WORDS[id] ?? [],
            lesson: statement.answer === "NOT GIVEN" && status !== "correct" ? LESSON : null,
        };
    });

    return {
        submitted: true,
        attemptId: input.attemptId,
        passageId: input.passageId,
        title: input.title,
        correct: questions.filter((question) => question.status === "correct").length,
        total: questions.length,
        passages: [passage],
        questions,
    };
}

export function buildDemoReview(attemptId: string, passageId: string, title: string, answers: Record<string, string>): ReviewPayload {
    const source = buildPassage(passageId);
    if (!source) throw new Error("Unknown demo passage");
    const passage: ReviewPassage = { id: source.id, title: source.title, eyebrow: source.eyebrow, paragraphs: source.paragraphs };
    const questions: ReviewQuestion[] = DEMO_QUESTIONS.map((question) => {
        const given = (answers[question.id] ?? "").trim();
        const correct = DEMO_ANSWER_KEY[question.id];
        const isCorrect = given.toLowerCase().replace(/\s+/g, " ") === correct.toLowerCase().replace(/\s+/g, " ");
        const correctLabel = question.type === "singleChoice"
            ? question.options?.find((option) => option.id === correct)?.text ?? correct
            : question.type === "matchingHeadings"
                ? question.headings?.find((heading) => heading.id === correct)?.text ?? correct
                : correct;
        const paragraphIndex = question.id === "demo-heading-1" ? 1 : question.id === "demo-heading-2" ? 2 : -1;
        return {
            id: question.id,
            number: question.number,
            type: question.type,
            prompt: question.prompt,
            passageId,
            status: !given ? "unanswered" : isCorrect ? "correct" : "incorrect",
            submittedAnswer: given || null,
            correctAnswers: [correctLabel],
            explanation: question.type === "matchingHeadings" ? "This heading captures the main idea of the target paragraph." : null,
            evidence: paragraphIndex >= 0 ? [{ paragraph: String.fromCharCode(65 + paragraphIndex), start: 0, end: source.paragraphs[paragraphIndex].text.length }] : [],
            paraphrases: [],
            vocabulary: [],
            lesson: null,
        };
    });
    return { submitted: true, attemptId, passageId, title, correct: questions.filter((question) => question.status === "correct").length, total: questions.length, passages: [passage], questions };
}

export function buildUnsubmittedReview(input: {
    attemptId: string;
    passageId: string;
    title: string;
    savedCount: number;
}): ReviewPayload {
    return { submitted: false, total: 10, ...input };
}

export function buildMultiPassageReview(): ReviewPayload {
    const passages: ReviewPassage[] = [
        {
            id: "mp-cooling",
            title: "Cooling Cities",
            eyebrow: "ACADEMIC READING · PASSAGE 1",
            paragraphs: [
                {
                    label: "A",
                    text: "Planting trees along streets can lower summer temperatures by several degrees. Shaded pavements also stay cooler after sunset, which helps residents sleep.",
                },
            ],
        },
        {
            id: "mp-tea",
            title: "The History of Tea",
            eyebrow: "ACADEMIC READING · PASSAGE 2",
            paragraphs: [
                {
                    label: "A",
                    text: "Tea was first drunk as a medicine in ancient China before it became an everyday drink. Traders later carried it along overland routes to Central Asia.",
                },
            ],
        },
    ];

    const [cooling, tea] = passages;
    const make = (
        number: number,
        passage: ReviewPassage,
        prompt: string,
        correct: string,
        given: string,
        quote: string,
        explanation: string,
    ): ReviewQuestion => ({
        id: `m${number}`,
        number,
        type: "tfng",
        prompt,
        passageId: passage.id,
        status: statusOf(correct, given),
        submittedAnswer: given || null,
        correctAnswers: [correct],
        explanation,
        evidence: evidenceFor(passage, "A", quote),
        paraphrases: [],
        lesson: null,
    });

    const questions = [
        make(1, cooling, "Street trees can lower summer temperatures.", "TRUE", "TRUE",
            "lower summer temperatures by several degrees", "The passage says trees can lower temperatures by several degrees."),
        make(2, cooling, "Shaded pavements retain more heat after sunset.", "FALSE", "TRUE",
            "stay cooler after sunset", "Shaded pavements stay cooler after sunset."),
        make(3, tea, "Tea was first used as a medicine.", "TRUE", "TRUE",
            "first drunk as a medicine in ancient China", "The passage says tea was first drunk as a medicine."),
        make(4, tea, "Tea reached Central Asia by sea.", "FALSE", "",
            "overland routes to Central Asia", "Traders carried tea along overland routes, not by sea."),
    ];

    return {
        submitted: true,
        attemptId: MULTI_PASSAGE_ATTEMPT_ID,
        passageId: "urban-beekeeping",
        title: "Mixed practice test",
        correct: questions.filter((question) => question.status === "correct").length,
        total: questions.length,
        passages,
        questions,
    };
}
