"use client";

import { useTranslate } from "@/i18n/language";

import { Mail } from "lucide-react";
import Image from "next/image";

export function ProfileHero({ fullName, email }: { fullName: string; email: string }) {
    const t = useTranslate();
    const initials = fullName.trim().split(/\s+/).slice(0, 2)
        .map((part) => Array.from(part)[0] ?? "").join("").toUpperCase() || "?";

    return (
        <header className="relative isolate overflow-hidden rounded-card border border-white/15 bg-linear-to-br from-[#32206c]/90 via-[#4a2ca1]/90 to-[#652fce]/90 p-5 text-white backdrop-blur-md sm:p-8 dark:from-[#211544]/90 dark:via-[#322073]/90 dark:to-[#522a9f]/90">
            <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
                <div className="absolute -top-20 -right-20 size-[245px] rounded-full border border-white/20 bg-white/10 sm:-top-24 sm:-right-12 sm:size-[390px]" />
                <div className="absolute -top-32 -right-24 size-[315px] rounded-full border border-white/15 sm:-top-40 sm:-right-20 sm:size-[525px]" />
                <div className="absolute -bottom-36 -left-20 size-[300px] rounded-full bg-[#a641fa]/30 blur-3xl" />
                <Image
                    src="/images/landing/img_mascot_ready.png"
                    alt=""
                    width={1143}
                    height={896}
                    preload
                    sizes="(max-width: 639px) 118px, (max-width: 767px) 215px, 310px"
                    className="absolute top-2 -right-1 w-[118px] drop-shadow-[0_12px_18px_#1c0c4c65] sm:top-auto sm:right-1 sm:-bottom-5 sm:w-[215px] md:right-4 md:-bottom-8 md:w-[285px] xl:right-8 xl:w-[310px]"
                />
            </div>
            <div className="flex min-w-0 flex-col gap-5 sm:mr-[205px] sm:gap-6 md:mr-[285px] xl:mr-[320px]">
                <div className="min-h-20 pr-24 sm:min-h-0 sm:pr-0">
                    <h1 className="text-[30px]/tight font-bold tracking-tight text-white sm:text-[38px]">{t("Profile")}</h1>
                    <p className="mt-1 text-sm leading-5 text-[#ebe1ff] sm:mt-2">{t("Manage your account and sign-in details.")}</p>
                </div>
                <div className="flex min-w-0 items-center gap-3.5 border-t border-white/20 pt-5 sm:gap-4 sm:pt-6">
                    <span aria-hidden className="grid size-14 shrink-0 place-items-center rounded-full bg-white/15 text-xl font-semibold ring-1 ring-white/40 sm:size-16 sm:text-[25px]">
                        {initials}
                    </span>
                    <div className="min-w-0">
                        <p dir="auto" className="text-lg/tight font-semibold text-white wrap-anywhere sm:text-xl">{fullName}</p>
                        <p className="mt-1.5 flex items-start gap-1.5 text-sm wrap-anywhere text-[#ebe1ff]">
                            <Mail aria-hidden className="mt-0.5 size-3.5 shrink-0" />
                            <span className="min-w-0" dir="ltr">{email}</span>
                        </p>
                    </div>
                </div>
            </div>
        </header>
    );
}
