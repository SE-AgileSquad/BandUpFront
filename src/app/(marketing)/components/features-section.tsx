"use client";

import { useTranslate } from "@/i18n/language";

import { FEATURES } from "../constants/landing";
import { FeatureRow } from "./feature-row";

export function FeaturesSection() {
    const t = useTranslate();
    return (
        <section
            id="features"
            aria-labelledby="features-title"
            className="container-page scroll-mt-24"
        >
            <h2 id="features-title" className="sr-only">
                {t(FEATURES.srTitle)}
            </h2>
            <div className="flex flex-col gap-12 lg:gap-20">
                {FEATURES.rows.map((row) => (
                    <FeatureRow key={row.eyebrow} {...row} />
                ))}
            </div>
        </section>
    );
}