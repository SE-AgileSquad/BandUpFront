import { ImageSlot } from "@/components/shared/image-slot";
import { WRITING_DECOR } from "../constants/writing";

export function Decorations({ variant }: { variant: "pencil" | "books" }) {
    return (
        <div
            aria-hidden
            className="pointer-events-none absolute inset-0 z-0 hidden xl:block"
        >
            <div className="absolute right-[60px] bottom-[45px] size-[200px]">
                <ImageSlot
                    src={WRITING_DECOR[variant].src}
                    alt=""
                    sizes="200px"
                    className="rounded-frame"
                />
            </div>
            <div className="absolute right-[280px] bottom-[190px] size-[65px]">
                <ImageSlot
                    src={WRITING_DECOR.star.src}
                    alt=""
                    sizes="65px"
                    className="rounded-frame"
                />
            </div>
        </div>
    );
}