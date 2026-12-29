import Image from "next/image";
import { cn } from "@/lib/utils";

const illustrations = {
  overview: "overview",
  passages: "passages",
  lessons: "lessons",
  writing: "writing",
  users: "users",
  empty: "empty",
  vocabulary: "vocabulary",
  paraphrase: "mapping",
} as const;

export type AdminArtName = keyof typeof illustrations;

export function AdminArt({ name, sizes, className, loading }: {
  name: AdminArtName;
  sizes: string;
  className?: string;
  loading?: "eager" | "lazy";
}) {
  return (
    <div aria-hidden="true" className={cn("pointer-events-none relative shrink-0 select-none", className)}>
      <Image
        src={`/images/admin/${illustrations[name]}.webp`}
        alt=""
        fill
        sizes={sizes}
        loading={loading}
        className="object-contain"
      />
    </div>
  );
}
