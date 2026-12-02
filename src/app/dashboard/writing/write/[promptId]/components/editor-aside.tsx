import { ImageSlot } from "@/components/shared/image-slot";
import { EDITOR_COPY } from "../constants/editor";

type EditorAsideProps = { remaining: number | null; creditsError: boolean };

export function EditorAside({ remaining, creditsError }: EditorAsideProps) {
    const copy = EDITOR_COPY.aside;

    return (
        <aside className="flex flex-col gap-[14px] rounded-card border border-border bg-card p-6 lg:sticky lg:top-9">
            <div className="relative h-[130px] w-[110px]">
                <ImageSlot src={undefined} alt={copy.imageAlt} sizes="110px" className="rounded-frame" />
            </div>
            <h2 className="text-[18px] leading-[26px] font-semibold text-foreground">{copy.title}</h2>
            <p className="text-[13px] leading-[21px] text-muted-foreground">{copy.body}</p>

            {remaining !== null ? (
                <span className="inline-flex h-9 items-center gap-2 self-start rounded-pill border border-border px-[14px] text-[14px] leading-[21px] font-medium text-foreground">
                    <span aria-hidden className="size-[14px] rounded-full bg-warning-soft-foreground" />
                    {copy.credits(remaining)}
                </span>
            ) : creditsError ? (
                <span className="inline-flex h-9 items-center self-start rounded-pill border border-border px-[14px] text-[14px] leading-[21px] font-medium text-muted-foreground">
                    {copy.unavailable}
                </span>
            ) : (
                <div aria-hidden className="h-9 w-24 animate-pulse rounded-pill bg-muted" />
            )}

            <p className="text-[12px] leading-[18px] text-muted-foreground">{copy.caption}</p>
        </aside>
    );
}