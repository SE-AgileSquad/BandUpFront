import { DASHBOARD_PAGE_TITLES, pageMetadata } from "@/constants/dashboard-nav";
import { WritingView } from "./components/writing-view";

export const metadata = pageMetadata(DASHBOARD_PAGE_TITLES.writing);

export default function WritingPage() {
    return <WritingView />;
}