import { PageTitle } from "@/components/dashboard/page-title";
import { DASHBOARD_PAGE_TITLES, pageMetadata } from "@/constants/dashboard-nav";
import { VocabularyRecommendations } from "./components/vocabulary-recommendations";
import { WordCardsLibrary } from "./components/word-cards-library";

export const metadata = pageMetadata(DASHBOARD_PAGE_TITLES.wordCards);

export default function WordCardsPage() {
    return (
        <div className="flex flex-col gap-5">
            <PageTitle
                title={DASHBOARD_PAGE_TITLES.wordCards}
                description="Build your vocabulary one reading at a time. Flip a card to review its meaning and context."
            />
            <VocabularyRecommendations />
            <WordCardsLibrary />
        </div>
    );
}
