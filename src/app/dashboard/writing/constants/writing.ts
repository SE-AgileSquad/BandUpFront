import { english, type Translate } from "@/i18n/format";
export const createWritingCopy = (t: Translate) => ({
    title: t("Writing"),
    subtitle: t("Choose what you want to do with your writing skills."),
    promptsSubtitle: t("Choose a Task 2 prompt. Each feedback check uses 1 credit."),
    options: {
        essays: {
            title: t("My Essays"),
            description: t("View your past writing submissions and check your scores."),
            action: t("View My Essays"),
            image: "/images/Writing/img_my_essays.png",
            imageAlt: t("Essay papers with a score"),
        },
        topics: {
            title: t("Writing Topics"),
            description: t("Try a new topic, write an essay and get your score."),
            action: t("Choose a Topic"),
            image: "/images/Writing/img_writing_topics.png",
            imageAlt: t("Writing paper and pencil"),
        },
    },
    pill: t("Task 2"),
    action: t("Write essay →"),
    footer: { prompt: t("Looking for past submissions?"), link: t("My Essays ›") },
    loading: t("Loading prompts"),
    empty: t("No prompts are available yet."),
    error: {
        title: t("Couldn’t load prompts"),
        text: t("Check your connection and try again."),
        retry: t("Try again"),
    },
} as const);

export const WRITING_COPY = createWritingCopy(english);