import { PageTitle } from "@/components/dashboard/page-title";
import { DASHBOARD_PAGE_TITLES, pageMetadata } from "@/constants/dashboard-nav";
import { RecordingPreparation } from "../components/recording-preparation";

export const metadata = pageMetadata(`${DASHBOARD_PAGE_TITLES.listening} test`);

export default async function ListeningPreparationPage({
    params,
}: {
    params: Promise<{ versionId: string }>;
}) {
    const { versionId } = await params;
    return (
        <>
            <PageTitle title={`${DASHBOARD_PAGE_TITLES.listening} test`} />
            <RecordingPreparation versionId={versionId} />
        </>
    );
}
