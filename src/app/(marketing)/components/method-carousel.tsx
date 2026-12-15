"use client";

import { usePersian, useTranslate } from "@/i18n/language";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { MethodStep } from "../types";
import styles from "./method-carousel.module.css";

type MethodCarouselProps = { steps: MethodStep[] };

const OPACITY_BY_DISTANCE = [1, 0.6, 0.25];
const SCALE_STEP = 0.14;
const MIN_SCALE = 0.6;
const AUTOPLAY_DELAY = 3600;
const MIN_SWIPE_DISTANCE = 50;

function getOffset(index: number, active: number, total: number) {
    let offset = (((index - active) % total) + total) % total;
    if (offset > total / 2) offset -= total;
    return offset;
}

export function MethodCarousel({ steps }: MethodCarouselProps) {
    const isFa = usePersian();
    const t = useTranslate();
    const reduceMotion = useReducedMotion();
    const [active, setActive] = useState(0);
    const [paused, setPaused] = useState(false);
    const dragStart = useRef<number | null>(null);

    const items = useMemo(
        () => [0, 1].flatMap((copy) => steps.map((step) => ({ step, key: `${step.number}-${copy}` }))),
        [steps],
    );
    const total = items.length;

    const next = () => setActive((p) => (p + 1) % total);
    const prev = () => setActive((p) => (p - 1 + total) % total);

    useEffect(() => {
        if (reduceMotion || paused || total <= 1) return;
        const id = setInterval(() => setActive((p) => (p + 1) % total), AUTOPLAY_DELAY);
        return () => clearInterval(id);
    }, [reduceMotion, paused, total]);

    const handlePointerDown = (e: React.PointerEvent) => {
        dragStart.current = e.clientX;
    };

    const handlePointerUp = (e: React.PointerEvent) => {
        if (dragStart.current === null) return;
        const distance = dragStart.current - e.clientX;
        dragStart.current = null;
        if (distance > MIN_SWIPE_DISTANCE) next();
        else if (distance < -MIN_SWIPE_DISTANCE) prev();
    };

    return (
        <div className="flex flex-col gap-5">
            <div
                className={styles.viewport}
                dir="ltr"
                onPointerDown={handlePointerDown}
                onPointerUp={handlePointerUp}
                onPointerCancel={() => (dragStart.current = null)}
                onMouseEnter={() => setPaused(true)}
                onMouseLeave={() => {
                    setPaused(false);
                    dragStart.current = null;
                }}
                aria-label={t("The five steps in the BandUp method")}
            >
                {items.map(({ step, key }, index) => {
                    const offset = getOffset(index, active, total);
                    const distance = Math.abs(offset);
                    const isCenter = distance === 0;
                    const opacity = OPACITY_BY_DISTANCE[distance] ?? 0;
                    const scale = Math.max(MIN_SCALE, 1 - distance * SCALE_STEP);

                    const style = {
                        "--offset": offset,
                        "--scale": scale,
                        "--opacity": opacity,
                        "--z": 10 - distance,
                        pointerEvents: opacity === 0 ? "none" : undefined,
                    } as CSSProperties;

                    return (
                        <div key={key} className={styles.slide} style={style} aria-hidden={!isCenter}>
                            <article dir={isFa ? "rtl" : "ltr"} className={cn(styles.card, "flex h-full flex-col gap-[10px] rounded-card border px-[22px] py-6", isCenter ? "bg-primary-soft" : "bg-card")}>
                                <span className="text-[13px] leading-[1.4] font-bold text-primary">{step.number}</span>
                                <h3 className="text-card-title text-foreground">{t(step.title)}</h3>
                                <p className="text-body-sm text-muted-foreground">{t(step.description)}</p>
                            </article>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
