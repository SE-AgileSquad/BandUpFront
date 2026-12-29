"use client";

import { useTranslate } from "@/i18n/language";

import { useEffect, useRef, type PointerEvent as ReactPointerEvent } from "react";
import { useReducedMotion } from "framer-motion";
import {
    BookOpenCheck,
    ChartNoAxesColumnIncreasing,
    Lightbulb,
    PenLine,
    RotateCcw,
    ScanSearch,
} from "lucide-react";
import { ImageSlot } from "@/components/shared/image-slot";
import styles from "./hero-wheel.module.css";

type HeroWheelProps = {
    image: string;
    imageAlt: string;
};

const ORBIT_ITEMS = [
    { label: "Practice", Icon: BookOpenCheck, position: "top" },
    { label: "Review", Icon: ScanSearch, position: "rightTop" },
    { label: "Learn", Icon: Lightbulb, position: "rightBottom" },
    { label: "Write", Icon: PenLine, position: "bottom" },
    { label: "Revisit", Icon: RotateCcw, position: "leftBottom" },
    { label: "Progress", Icon: ChartNoAxesColumnIncreasing, position: "leftTop" },
] as const;

const SPIN_DURATION = 36;

export function HeroWheel({ image, imageAlt }: HeroWheelProps) {
    const t = useTranslate();
    const reduceMotion = useReducedMotion();
    const wheelRef = useRef<HTMLDivElement>(null);
    const orbitRef = useRef<HTMLDivElement>(null);
    const rotationRef = useRef(0);
    const dragRef = useRef<{ pointerId: number; angle: number } | null>(null);

    useEffect(() => {
        let frame = 0;
        let previousTime = 0;

        const animate = (time: number) => {
            if (previousTime && !dragRef.current && !reduceMotion) {
                rotationRef.current += ((time - previousTime) / 1000) * (360 / SPIN_DURATION);
            }
            previousTime = time;

            const rotation = rotationRef.current;
            if (orbitRef.current) {
                orbitRef.current.style.transform = `rotate(${rotation}deg)`;
                orbitRef.current.querySelectorAll<HTMLElement>("[data-counter-spin]").forEach((item) => {
                    item.style.transform = `rotate(${-rotation}deg)`;
                });
            }
            frame = requestAnimationFrame(animate);
        };

        frame = requestAnimationFrame(animate);
        return () => cancelAnimationFrame(frame);
    }, [reduceMotion]);

    const getPointerAngle = (event: ReactPointerEvent<HTMLDivElement>) => {
        const rect = wheelRef.current?.getBoundingClientRect();
        if (!rect) return 0;
        return Math.atan2(event.clientY - (rect.top + rect.height / 2), event.clientX - (rect.left + rect.width / 2));
    };

    const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
        if (event.pointerType !== "mouse" || event.button !== 0) return;
        event.preventDefault();
        event.currentTarget.setPointerCapture(event.pointerId);
        dragRef.current = { pointerId: event.pointerId, angle: getPointerAngle(event) };
    };

    const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
        const drag = dragRef.current;
        if (!drag || drag.pointerId !== event.pointerId) return;

        const angle = getPointerAngle(event);
        let delta = angle - drag.angle;
        if (delta > Math.PI) delta -= 2 * Math.PI;
        if (delta < -Math.PI) delta += 2 * Math.PI;
        rotationRef.current += (delta * 180) / Math.PI;
        drag.angle = angle;
    };

    const finishDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
        if (dragRef.current?.pointerId === event.pointerId) dragRef.current = null;
    };

    return (
        <div
            ref={wheelRef}
            className={styles.wheel}
            aria-label={t("BandUp practice and review cycle")}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={finishDrag}
            onPointerCancel={finishDrag}
        >
            <div className={styles.orbitLine} aria-hidden="true" />
            <div
                ref={orbitRef}
                className={styles.orbit}
                aria-hidden="true"
            >
                {ORBIT_ITEMS.map(({ Icon, label, position }) => (
                    <div key={label} className={`${styles.node} ${styles[position]}`}>
                        <div
                            className={styles.nodeContent}
                            data-counter-spin
                        >
                            <Icon className={styles.icon} strokeWidth={1.8} />
                            <span className={styles.label}>{t(label)}</span>
                        </div>
                    </div>
                ))}
            </div>
            <div className={styles.centerImage}>
                <ImageSlot
                    src={image}
                    alt={imageAlt}
                    priority
                    sizes="(min-width: 1280px) 350px, (min-width: 1024px) 300px, (min-width: 768px) 260px, 200px"
                />
            </div>
        </div>
    );
}
