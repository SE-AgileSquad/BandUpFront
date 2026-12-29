import { PageTitle } from "@/components/dashboard/page-title";
import { DASHBOARD_PAGE_TITLES, pageMetadata } from "@/constants/dashboard-nav";
import { ListeningCatalog } from "./components/listening-catalog";

export const metadata = pageMetadata(DASHBOARD_PAGE_TITLES.listening);

export default function ListeningPage() {
    return (
        <>
            <PageTitle title={DASHBOARD_PAGE_TITLES.listening} />
            <ListeningCatalog />
        </>
    );
}
