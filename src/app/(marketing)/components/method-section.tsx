"use client";

import { useTranslate } from "@/i18n/language";

import { METHOD } from "../constants/landing";
import { MethodCarousel } from "./method-carousel";

export function MethodSection() {
    const t = useTranslate();
    return (
        <section id="method" aria-labelledby="method-title" className="container-page scroll-mt-24">
            <div className="flex flex-col gap-8">
                <div className="flex flex-col gap-3">
                    <p className="text-eyebrow text-primary">{t(METHOD.eyebrow)}</p>
                    <h2 id="method-title" className="text-h2">{t(METHOD.title)}</h2>
                </div>
                <MethodCarousel steps={METHOD.steps} />
            </div>
        </section>
    );
}
