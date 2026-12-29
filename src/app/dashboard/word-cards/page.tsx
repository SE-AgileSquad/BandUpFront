import { DASHBOARD_PAGE_TITLES, pageMetadata } from "@/constants/dashboard-nav";
import { VocabularyRecommendations } from "./components/vocabulary-recommendations";

export const metadata = pageMetadata(DASHBOARD_PAGE_TITLES.wordCards);

export default function WordCardsPage() {
    return <VocabularyRecommendations />;
}
