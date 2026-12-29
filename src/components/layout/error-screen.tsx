"use client";

import { useTranslate } from "@/i18n/language";

import { ArrowLeft, RefreshCw } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";

const illustrations = {
  "403": "/images/admin/users.webp",
  "404": "/images/errors/not-found.webp",
  "500": "/images/result/img_sad.png",
};

type Props = {
  code: keyof typeof illustrations;
  title: string;
  description?: string;
  reference?: string;
  action: { label: string } & ({ href: string } | { retry: () => void });
};

export function ErrorScreen({ code, title, description, reference, action }: Props) {
  const t = useTranslate();
  return (
    <section aria-label={t(title)} className="grid min-h-[min(100dvh,44rem)] place-items-center px-4 py-8 sm:px-6">
      <div className="w-full max-w-[34rem] rounded-card border bg-card px-5 py-7 text-center shadow-lg shadow-primary/5 sm:px-10 sm:py-10">
        <div className="relative mx-auto mb-4 h-40 w-full max-w-56 sm:h-52 sm:max-w-64">
          <div aria-hidden className="absolute inset-x-7 inset-y-4 rounded-full bg-primary-soft/85 blur-xl" />
          <Image src={illustrations[code]} alt="" fill sizes="(min-width: 640px) 256px, 224px" loading="eager" className="object-contain" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          <span className="mb-2 block text-5xl font-extrabold text-accent-foreground tabular-nums sm:text-6xl">{code}</span>
          {t(title)}
        </h1>
        {description && <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">{t(description)}</p>}
        <div className="mt-6">
          {"href" in action
            ? <Button asChild variant="gradient"><Link href={action.href}><ArrowLeft aria-hidden />{t(action.label)}</Link></Button>
            : <Button type="button" variant="gradient" onClick={action.retry}><RefreshCw aria-hidden />{t(action.label)}</Button>}
        </div>
        {reference && <p className="mt-4 text-xs text-muted-foreground">{t("Reference:")} <code className="wrap-anywhere">{reference}</code></p>}
      </div>
    </section>
  );
}
