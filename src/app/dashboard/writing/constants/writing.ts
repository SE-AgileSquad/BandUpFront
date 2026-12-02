export const WRITING_COPY = {
    title: "Writing",
    subtitle: "Choose what you want to do with your writing skills.",
    promptsSubtitle: "Choose a Task 2 prompt. Each feedback check uses 1 credit.",
    options: {
        essays: {
            title: "My Essays",
            description: "View your past writing submissions and check your scores.",
            action: "View My Essays",
            image: "/images/Writing/img_my_essays.png",
            imageAlt: "Essay papers with a score",
        },
        topics: {
            title: "Writing Topics",
            description: "Try a new topic, write an essay and get your score.",
            action: "Choose a Topic",
            image: "/images/Writing/img_writing_topics.png",
            imageAlt: "Writing paper and pencil",
        },
    },
    pill: "Task 2",
    action: "Write essay →",
    footer: { prompt: "Looking for past submissions?", link: "My Essays ›" },
    loading: "Loading prompts",
    empty: "No prompts are available yet.",
    error: {
        title: "Couldn’t load prompts",
        text: "Check your connection and try again.",
        retry: "Try again",
    },
} as const;