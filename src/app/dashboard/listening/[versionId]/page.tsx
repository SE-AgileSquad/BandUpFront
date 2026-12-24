import { RecordingPreparation } from "../components/recording-preparation";

export default async function ListeningPreparationPage({
    params,
}: {
    params: Promise<{ versionId: string }>;
}) {
    const { versionId } = await params;
    return <RecordingPreparation versionId={versionId} />;
}
