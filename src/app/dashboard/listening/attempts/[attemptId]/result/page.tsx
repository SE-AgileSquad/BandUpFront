import { PageTitle } from "@/components/dashboard/page-title";
import { DASHBOARD_PAGE_TITLES, pageMetadata } from "@/constants/dashboard-nav";
import { ListeningResultView } from "../../../components/listening-result-view";

export const metadata = pageMetadata(`${DASHBOARD_PAGE_TITLES.listening} result`);

export default async function ListeningResultPage({
    params,
}: {
    params: Promise<{ attemptId: string }>;
}) {
    const { attemptId } = await params;
    return (
        <>
            <PageTitle title={`${DASHBOARD_PAGE_TITLES.listening} result`} />
            <ListeningResultView attemptId={attemptId} />
        </>
    );
}
