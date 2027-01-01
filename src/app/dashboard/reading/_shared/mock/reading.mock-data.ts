import { DASHBOARD_ROUTES } from "@/constants/routes";
import type { Passage, Question, ResultPayload, TfngValue } from "../types";

export const PASSAGE_CATALOG = [
    { id: "urban-beekeeping", title: "Urban Beekeeping" },
    { id: "cooling-cities", title: "Cooling Cities" },
    { id: "history-of-tea", title: "The History of Tea" },
    { id: "history-of-timekeeping", title: "The history of timekeeping" },
    { id: "passage-5", title: "Passage 5" },
    { id: "passage-6", title: "Passage 6" },
    { id: "question-types-demo", title: "How Urban Gardens Grow" },
];

const DEMO_BODY = `Community gardens have become common in many neighbourhoods. A vacant lot can be turned into a shared growing space where residents raise vegetables, exchange skills and meet people nearby. The gardens are usually small, but their value is not limited to the food they produce.\n\nWater is one of the first practical challenges. Some gardens collect rain from nearby roofs in storage tanks, while others share an outdoor tap with a school or community centre. In dry months, gardeners often cover the soil with mulch to slow evaporation.\n\nA successful garden also needs a clear plan for shared work. In one project, volunteers chose a weekly rota, and each participant signed up for a task such as watering, composting or welcoming new members. The group found that short, regular shifts were easier to maintain than occasional long workdays.\n\nResearchers have measured the social effects of these spaces, but they have not yet established whether community gardens reduce household food costs over an entire year. Results vary with crop choice, weather and how much time members can contribute.`;

export const DEMO_QUESTIONS: Question[] = [
    { id: "demo-single-1", number: 1, type: "singleChoice", groupLabel: "Questions 1–2 · Choose one answer", prompt: "According to paragraph A, what is one benefit of a community garden?", options: [
        { id: "8f67ee11-64ae-4ba7-9aba-25e321db5001", text: "It guarantees a large harvest for every resident." },
        { id: "8f67ee11-64ae-4ba7-9aba-25e321db5002", text: "It gives neighbours a place to meet and share skills." },
        { id: "8f67ee11-64ae-4ba7-9aba-25e321db5003", text: "It removes the need for local shops." },
    ] },
    { id: "demo-single-2", number: 2, type: "singleChoice", groupLabel: "Questions 1–2 · Choose one answer", prompt: "What did gardeners use to reduce water loss from soil?", options: [
        { id: "8f67ee11-64ae-4ba7-9aba-25e321db5011", text: "Plastic covers" },
        { id: "8f67ee11-64ae-4ba7-9aba-25e321db5012", text: "Mulch" },
        { id: "8f67ee11-64ae-4ba7-9aba-25e321db5013", text: "Extra fertiliser" },
    ] },
    { id: "demo-short-1", number: 3, type: "shortAnswer", groupLabel: "Questions 3–4 · No more than two words", prompt: "What do some gardens collect from roofs?", wordLimit: { maxWords: 2, maxNumbers: 0 } },
    { id: "demo-short-2", number: 4, type: "shortAnswer", groupLabel: "Questions 3–4 · No more than two words", prompt: "What kind of shifts were easier to maintain?", wordLimit: { maxWords: 2, maxNumbers: 0 } },
    { id: "demo-heading-1", number: 5, type: "matchingHeadings", groupLabel: "Questions 5–6 · Match a heading to each paragraph", prompt: "Choose the best heading for paragraph B.", paragraphText: DEMO_BODY.split("\n\n")[1], headings: [
        { id: "8f67ee11-64ae-4ba7-9aba-25e321db5101", text: "Making limited water go further" },
        { id: "8f67ee11-64ae-4ba7-9aba-25e321db5102", text: "Measuring the value of harvests" },
        { id: "8f67ee11-64ae-4ba7-9aba-25e321db5103", text: "Finding volunteers for a project" },
        { id: "8f67ee11-64ae-4ba7-9aba-25e321db5104", text: "A place for neighbours to gather" },
    ] },
    { id: "demo-heading-2", number: 6, type: "matchingHeadings", groupLabel: "Questions 5–6 · Match a heading to each paragraph", prompt: "Choose the best heading for paragraph C.", paragraphText: DEMO_BODY.split("\n\n")[2], headings: [
        { id: "8f67ee11-64ae-4ba7-9aba-25e321db5101", text: "Making limited water go further" },
        { id: "8f67ee11-64ae-4ba7-9aba-25e321db5102", text: "Measuring the value of harvests" },
        { id: "8f67ee11-64ae-4ba7-9aba-25e321db5103", text: "Finding volunteers for a project" },
        { id: "8f67ee11-64ae-4ba7-9aba-25e321db5104", text: "A place for neighbours to gather" },
    ] },
];
export const DEMO_ANSWER_KEY: Record<string, string> = {
    "demo-single-1": "8f67ee11-64ae-4ba7-9aba-25e321db5002",
    "demo-single-2": "8f67ee11-64ae-4ba7-9aba-25e321db5012",
    "demo-short-1": "rainwater",
    "demo-short-2": "short regular",
    "demo-heading-1": "8f67ee11-64ae-4ba7-9aba-25e321db5101",
    "demo-heading-2": "8f67ee11-64ae-4ba7-9aba-25e321db5103",
};

const PARAGRAPHS = [
    {
        label: "A",
        text: "Over the past two decades, keeping bees has moved from the countryside to the city. Hives now sit on the roofs of offices, hotels and apartment blocks in cities across Europe, North America and Asia. One reason is the variety of food on offer: parks, balconies and street trees flower at different times of the year, so a colony in a dense neighbourhood often finds nectar within a few hundred metres of its hive. Some beekeepers report that their city colonies produce more honey than those they once kept in farmland, where a single crop may flower for only a few weeks.",
    },
    {
        label: "B",
        text: "Cities are not simply a safe haven, however. Traffic fumes and building work add dust and chemicals to the air, and researchers continue to study whether these end up in the honey. Most municipal authorities allow beekeeping but ask hobbyists to register their hives, and a handful of cities limit the number of hives per street. Ecologists have also raised a concern: when thousands of managed honeybees compete for the same flowers, wild pollinators such as solitary bees may have less to eat. As a result, several conservation groups now encourage city dwellers to plant flowers rather than to add hives.",
    },
    {
        label: "C",
        text: "Urban beekeeping also has a social side. Many schools use rooftop hives to teach children about food and the environment, and community projects sell honey to fund neighbourhood gardens. Yet the hobby demands more skill than newcomers expect. A colony can swarm in early summer, which alarms neighbours, and a beginner who has not been trained may lose the hive in its first winter. Experienced keepers therefore advise new members to join a local association and to spend a season helping at an established apiary before buying their own bees.",
    },
];

export const STATEMENTS: { prompt: string; answer: TfngValue }[] = [
    { prompt: "Beekeeping in cities is limited to Europe.", answer: "FALSE" },
    { prompt: "City colonies can find nectar close to their hives.", answer: "TRUE" },
    { prompt: "Farmland always produces more honey than city hives.", answer: "FALSE" },
    { prompt: "Scientists have proved that city honey is unsafe to eat.", answer: "FALSE" },
    { prompt: "All cities ban hives within a set distance of schools.", answer: "NOT GIVEN" },
    { prompt: "Some cities restrict how many hives may be kept on one street.", answer: "TRUE" },
    { prompt: "Too many honeybee hives may harm wild pollinators.", answer: "TRUE" },
    { prompt: "Conservation groups recommend adding more hives to city rooftops.", answer: "FALSE" },
    { prompt: "Hives in schools have reduced the number of swarms.", answer: "NOT GIVEN" },
    { prompt: "Beginners are advised to help at an established apiary before buying bees.", answer: "TRUE" },
];

export const ANSWER_KEY: Record<string, string> = Object.fromEntries(
    STATEMENTS.map((statement, index) => [`q${index + 1}`, statement.answer]),
);

const GROUP_LABEL = "Questions 1–10 · True, False or Not Given";

export function buildPassage(passageId: string): Passage | null {
    const index = PASSAGE_CATALOG.findIndex((passage) => passage.id === passageId);
    if (index === -1) return null;
    if (passageId === "question-types-demo") return {
        id: passageId, title: PASSAGE_CATALOG[index].title, eyebrow: "FRONTEND QUESTION TYPE DEMO",
        body: DEMO_BODY,
        paragraphs: DEMO_BODY.split("\n\n").map((text, paragraphIndex) => ({ label: String.fromCharCode(65 + paragraphIndex), text })),
        questions: DEMO_QUESTIONS,
    };
    return {
        id: passageId,
        title: PASSAGE_CATALOG[index].title,
        eyebrow: `ACADEMIC READING · PASSAGE ${index + 1}`,
        paragraphs: PARAGRAPHS,
        questions: STATEMENTS.map((statement, i) => ({
            id: `q${i + 1}`,
            number: i + 1,
            type: "tfng",
            groupLabel: GROUP_LABEL,
            prompt: statement.prompt,
        })),
    };
}

const BAND_BY_SCORE = [4, 4, 4, 4.5, 5, 5.5, 6, 6.5, 7.5, 8, 8.5];

function headlineFor(correct: number, total: number) {
    const ratio = correct / total;
    if (ratio >= 0.9) return "Excellent work!";
    if (ratio >= 0.7) return "Good effort!";
    if (ratio >= 0.4) return "Keep going!";
    return "Every mistake is a lesson.";
}

export function scoreAnswers(
    passageId: string,
    attemptId: string,
    title: string,
    answers: Record<string, string>,
): ResultPayload {
    if (passageId === "question-types-demo") {
        const normalize = (value: string) => value.trim().replace(/\s+/g, " ").toLowerCase();
        const correct = DEMO_QUESTIONS.filter((question) => normalize(answers[question.id] ?? "") === normalize(DEMO_ANSWER_KEY[question.id])).length;
        const total = DEMO_QUESTIONS.length;
        return {
            attemptId, passageId, title, correct, total,
            headline: headlineFor(correct, total), band: BAND_BY_SCORE[Math.min(correct, 10)],
            answered: DEMO_QUESTIONS.filter((question) => answers[question.id]?.trim()).length,
            breakdown: [
                { label: "Single choice", correct: DEMO_QUESTIONS.slice(0, 2).filter((question) => normalize(answers[question.id] ?? "") === normalize(DEMO_ANSWER_KEY[question.id])).length, total: 2 },
                { label: "Short answer", correct: DEMO_QUESTIONS.slice(2, 4).filter((question) => normalize(answers[question.id] ?? "") === normalize(DEMO_ANSWER_KEY[question.id])).length, total: 2 },
                { label: "Matching headings", correct: DEMO_QUESTIONS.slice(4).filter((question) => normalize(answers[question.id] ?? "") === normalize(DEMO_ANSWER_KEY[question.id])).length, total: 2 },
            ],
        };
    }
    const groups: Record<TfngValue, { correct: number; total: number }> = {
        TRUE: { correct: 0, total: 0 },
        FALSE: { correct: 0, total: 0 },
        "NOT GIVEN": { correct: 0, total: 0 },
    };
    let correct = 0;

    STATEMENTS.forEach((statement, index) => {
        const stored = (answers[`q${index + 1}`] ?? "").trim().toUpperCase();
        const given = stored === "NOT_GIVEN" ? "NOT GIVEN" : stored;
        groups[statement.answer].total += 1;
        if (given === statement.answer) {
            correct += 1;
            groups[statement.answer].correct += 1;
        }
    });

    const total = STATEMENTS.length;
    const wrong = total - correct;

    return {
        attemptId,
        passageId,
        title,
        correct,
        total,
        headline: headlineFor(correct, total),
        band: BAND_BY_SCORE[Math.min(correct, 10)],
        answered: STATEMENTS.filter((_, index) => answers[`q${index + 1}`]?.trim()).length,
        breakdown: [
            { label: "True statements", ...groups.TRUE },
            { label: "False statements", ...groups.FALSE },
            { label: "Not Given statements", ...groups["NOT GIVEN"] },
        ],
        suggestedLesson:
            wrong > 0
                ? { title: "Spotting Not Given answers", href: DASHBOARD_ROUTES.LESSONS }
                : undefined,
        newParaphraseCount: wrong > 0 ? wrong : undefined,
    };
}

export const SEED_TEA_ANSWERS: Record<string, string> = Object.fromEntries(
  Object.entries({ ...ANSWER_KEY, q2: "FALSE", q9: "TRUE" }).filter(([key]) => key !== "q3"),
);
