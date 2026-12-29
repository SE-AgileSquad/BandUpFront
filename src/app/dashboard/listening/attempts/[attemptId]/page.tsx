import { ListeningAttemptView } from "../../components/listening-attempt-view";

export default async function ListeningAttemptPage({
    params,
}: {
    params: Promise<{ attemptId: string }>;
}) {
    const { attemptId } = await params;
    return <ListeningAttemptView attemptId={attemptId} />;
}
