import { DASHBOARD_PAGE_TITLES, pageMetadata } from "@/constants/dashboard-nav";
import { TopicsView } from "./topics-view";

export const metadata = pageMetadata(DASHBOARD_PAGE_TITLES.writing);

export default function WritingTopicsPage() {
    return <TopicsView />;
}
