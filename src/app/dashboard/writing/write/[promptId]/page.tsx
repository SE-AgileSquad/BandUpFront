import type { Metadata } from "next";
import { Suspense } from "react";
import { EditorScreen } from "./components/editor-screen";
import { EditorSkeleton } from "./components/editor-skeleton";
import { EDITOR_COPY } from "./constants/editor";

export const metadata: Metadata = {
    title: { absolute: EDITOR_COPY.metadata },
};

export default async function WritingEditorPage({
    params,
}: {
    params: Promise<{ promptId: string }>;
}) {
    const { promptId } = await params;

    return (
        <Suspense fallback={<EditorSkeleton />}>
            <EditorScreen promptId={promptId} />
        </Suspense>
    );
}