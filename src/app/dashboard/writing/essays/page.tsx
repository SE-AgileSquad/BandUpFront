import type { Metadata } from "next";
import { EssaysView } from "./components/essays-view";
import { ESSAYS_COPY } from "./components/essays";

export const metadata: Metadata = {
    title: { absolute: ESSAYS_COPY.metadata },
};

export default function WritingEssaysPage() {
    return <EssaysView />;
}