import { ParaphraseEditor } from "../../_components/paraphrase-editor";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <ParaphraseEditor id={(await params).id} />;
}
