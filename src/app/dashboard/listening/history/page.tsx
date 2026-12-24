import { PageTitle } from "@/components/dashboard/page-title";
import { DASHBOARD_PAGE_TITLES, pageMetadata } from "@/constants/dashboard-nav";
import { ListeningHistory } from "../components/listening-history";

export const metadata = pageMetadata(`${DASHBOARD_PAGE_TITLES.listening} history`);

export default function ListeningHistoryPage() {
    return (
        <>
            <PageTitle title={`${DASHBOARD_PAGE_TITLES.listening} history`} />
            <ListeningHistory />
        </>
    );
}
