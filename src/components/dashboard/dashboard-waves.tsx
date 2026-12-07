"use client";

import { useId } from "react";
import { motion, useReducedMotion } from "framer-motion";

type WaveProfile = readonly [number, number, number, number, number];

type WaveTheme = {
    primary: string;
    accent: string;
    top: WaveProfile;
    bottom: WaveProfile;
    duration: number;
};

const THEMES: Record<string, WaveTheme> = {
    dashboard: { primary: "#8170df", accent: "#b3a5f2", top: [104, 168, 112, 52, 138], bottom: [144, 96, 166, 115, 92], duration: 32 },
    lessons: { primary: "#866ee0", accent: "#c2b5f3", top: [150, 88, 132, 175, 88], bottom: [112, 176, 128, 86, 154], duration: 37 },
    reading: { primary: "#765bd7", accent: "#b8a8ef", top: [78, 124, 180, 118, 152], bottom: [178, 126, 84, 150, 106], duration: 35 },
    readingDetail: { primary: "#8c72dd", accent: "#c8b8f5", top: [178, 128, 74, 106, 164], bottom: [92, 152, 178, 128, 78], duration: 39 },
    readingTest: { primary: "#8062dc", accent: "#b9a7f1", top: [86, 126, 162, 112, 174], bottom: [164, 112, 82, 138, 188], duration: 48 },
    readingResult: { primary: "#9a7be4", accent: "#d0c0f6", top: [126, 176, 124, 80, 168], bottom: [156, 112, 84, 150, 182], duration: 34 },
    readingReview: { primary: "#7755d3", accent: "#baa6ed", top: [88, 142, 194, 146, 96], bottom: [172, 112, 76, 134, 180], duration: 41 },
    mistakes: { primary: "#a974d4", accent: "#d3b8f0", top: [170, 114, 76, 132, 188], bottom: [102, 158, 194, 136, 88], duration: 36 },
    paraphrase: { primary: "#936fce", accent: "#c5a9eb", top: [112, 70, 148, 196, 128], bottom: [186, 128, 86, 122, 168], duration: 40 },
    wordCards: { primary: "#9a77d7", accent: "#d3bef2", top: [190, 132, 90, 148, 196], bottom: [84, 136, 190, 154, 98], duration: 38 },
    writing: { primary: "#7868c5", accent: "#b0a4e7", top: [92, 154, 196, 136, 82], bottom: [154, 94, 126, 184, 142], duration: 33 },
    writingTopics: { primary: "#8b6ac8", accent: "#c8b4eb", top: [154, 196, 132, 78, 114], bottom: [96, 144, 184, 130, 170], duration: 42 },
    writingEditor: { primary: "#7568cf", accent: "#b5aaf0", top: [82, 126, 168, 112, 184], bottom: [184, 132, 92, 154, 106], duration: 44 },
    writingEssays: { primary: "#a674c9", accent: "#d4b8ea", top: [184, 132, 88, 122, 174], bottom: [100, 158, 184, 124, 82], duration: 37 },
    writingSubmission: { primary: "#765fc9", accent: "#b5a9ea", top: [120, 184, 146, 82, 146], bottom: [164, 112, 80, 138, 188], duration: 46 },
    assistant: { primary: "#8267d8", accent: "#c1b2f0", top: [144, 90, 142, 192, 132], bottom: [184, 136, 88, 112, 164], duration: 40 },
    search: { primary: "#765dd3", accent: "#baaaef", top: [82, 136, 188, 144, 96], bottom: [118, 178, 140, 88, 152], duration: 35 },
    history: { primary: "#a06fc4", accent: "#d0b1e5", top: [176, 132, 80, 118, 174], bottom: [92, 142, 194, 158, 108], duration: 43 },
    billing: { primary: "#8e6dbd", accent: "#c5b2e3", top: [102, 162, 188, 126, 76], bottom: [172, 122, 88, 148, 194], duration: 39 },
    billingCredits: { primary: "#9974c7", accent: "#cfb8eb", top: [166, 108, 78, 142, 188], bottom: [86, 142, 186, 124, 80], duration: 42 },
    billingPurchases: { primary: "#aa7bcb", accent: "#d6b7e9", top: [88, 144, 190, 148, 102], bottom: [190, 136, 92, 120, 168], duration: 45 },
    billingOrder: { primary: "#966ec2", accent: "#cdb0e3", top: [194, 142, 88, 124, 172], bottom: [104, 162, 190, 138, 86], duration: 47 },
    profile: { primary: "#8a72c5", accent: "#c1afe8", top: [126, 78, 144, 198, 152], bottom: [178, 124, 82, 130, 188], duration: 40 },
};

const DEFAULT_THEME = THEMES.dashboard;

const MOTION_PHASES = [
    { x: [0, -8, 0], y: [0, 6, 0], delay: 0 },
    { x: [0, 5, -6, 0], y: [0, -4, 3, 0], delay: 3.4 },
    { x: [0, -3, 7, -2, 0], y: [0, 4, -5, 2, 0], delay: 6.8 },
    { x: [0, 8, -2, 0], y: [0, -6, 5, 0], delay: 2.1 },
    { x: [0, -10, 4, 0], y: [0, 3, -6, 0], delay: 8.4 },
    { x: [0, 4, -8, 2, 0], y: [0, -2, 7, -3, 0], delay: 4.9 },
    { x: [0, -5, 6, 0], y: [0, -7, 2, 0], delay: 10.1 },
    { x: [0, 7, -4, 0], y: [0, 5, -6, 0], delay: 1.3 },
] as const;

function themeForPath(pathname: string): WaveTheme {
    const segments = pathname.split("/").filter(Boolean);
    const section = segments[1];
    const subpage = segments[2];

    if (section === "reading") {
        if (segments[3] === "test") return THEMES.readingTest;
        if (segments[3] === "review") return THEMES.readingReview;
        if (segments[3] === "result") return THEMES.readingResult;
        return segments.length > 2 ? THEMES.readingDetail : THEMES.reading;
    }

    if (section === "writing") {
        if (subpage === "write") return THEMES.writingEditor;
        if (subpage === "essays" && segments.length > 3) return THEMES.writingSubmission;
        if (subpage === "essays") return THEMES.writingEssays;
        if (subpage === "topics") return THEMES.writingTopics;
        return THEMES.writing;
    }

    if (section === "billing") {
        if (subpage === "credits") return THEMES.billingCredits;
        if (subpage === "purchases") return THEMES.billingPurchases;
        if (subpage === "orders") return THEMES.billingOrder;
        return THEMES.billing;
    }

    const themeKey = section === "word-cards" ? "wordCards" : section;
    return themeKey ? THEMES[themeKey] ?? DEFAULT_THEME : DEFAULT_THEME;
}

function wavePath([left, leftInner, center, rightInner, right]: WaveProfile, edge: "top" | "bottom", offset: number) {
    const [l, li, c, ri, r] = [left, leftInner, center, rightInner, right].map((point) => point + offset);

    if (edge === "top") {
        return `M0 -40H1440V${r}C1280 ${ri} 1120 ${c} 960 ${c}C760 ${c} 620 ${li} 440 ${li}C260 ${li} 120 ${l} 0 ${l}V-40Z`;
    }

    return `M0 340V${l}C120 ${l} 260 ${li} 440 ${li}C620 ${li} 760 ${c} 960 ${c}C1120 ${c} 1280 ${ri} 1440 ${r}V340Z`;
}

function waveLinePath(
    [left, leftInner, center, rightInner, right]: WaveProfile,
    offset: number,
    phase: WaveProfile,
) {
    const [l, li, c, ri, r] = [
        left + offset + phase[0],
        leftInner + offset + phase[1],
        center + offset + phase[2],
        rightInner + offset + phase[3],
        right + offset + phase[4],
    ];
    return `M0 ${l}C120 ${l} 260 ${li} 440 ${li}C620 ${li} 760 ${c} 960 ${c}C1120 ${c} 1280 ${ri} 1440 ${r}`;
}

export function DashboardWaves({ pathname }: { pathname: string }) {
    const reduceMotion = useReducedMotion();
    const id = useId().replace(/:/g, "");
    const theme = themeForPath(pathname);
    const topGradient = `${id}-top`;
    const bottomGradient = `${id}-bottom`;

    const animate = (phase: number) => {
        if (reduceMotion) return undefined;
        const motionPhase = MOTION_PHASES[phase] ?? MOTION_PHASES[0];
        return { x: [...motionPhase.x], y: [...motionPhase.y] };
    };

    const transition = (duration: number, phase: number) => {
        const motionPhase = MOTION_PHASES[phase] ?? MOTION_PHASES[0];
        return {
            duration,
            ease: "easeInOut" as const,
            repeat: Infinity,
            delay: motionPhase.delay,
        };
    };

    return (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden opacity-100 dark:opacity-60">
            <div className="absolute inset-x-0 bottom-0 h-[60vh] min-h-[360px]">
                <div
                    className="absolute -bottom-28 left-[2%] size-[24rem] rounded-full blur-[100px] sm:size-[32rem]"
                    style={{ backgroundColor: theme.accent, opacity: 0.2 }}
                />
                <div
                    className="absolute -right-24 -bottom-32 size-[22rem] rounded-full blur-[90px] sm:size-[30rem]"
                    style={{ backgroundColor: theme.primary, opacity: 0.12 }}
                />
                <div
                    className="absolute -bottom-40 left-1/2 size-[20rem] -translate-x-1/2 rounded-full blur-[110px] sm:size-[28rem]"
                    style={{ backgroundColor: theme.accent, opacity: 0.13 }}
                />
            </div>

            <svg className="absolute inset-x-0 top-0 h-[280px] w-full" viewBox="0 0 1440 300" preserveAspectRatio="none">
                <defs>
                    <linearGradient id={topGradient} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={theme.primary} stopOpacity="0.24" />
                        <stop offset="62%" stopColor={theme.primary} stopOpacity="0.12" />
                        <stop offset="100%" stopColor={theme.primary} stopOpacity="0" />
                    </linearGradient>
                </defs>
                <motion.path
                    d={wavePath(theme.top, "top", 0)}
                    fill={`url(#${topGradient})`}
                    initial={false}
                    animate={animate(0)}
                    transition={transition(theme.duration, 0)}
                />
                <motion.path
                    d={wavePath(theme.top, "top", 34)}
                    fill={theme.accent}
                    fillOpacity="0.075"
                    initial={false}
                    animate={animate(1)}
                    transition={transition(theme.duration + 7, 1)}
                />
                <motion.path
                    d={waveLinePath(theme.top, 8, [0, 16, -8, 14, 2])}
                    fill="none"
                    stroke={theme.primary}
                    strokeOpacity="0.44"
                    strokeWidth="1.5"
                    vectorEffect="non-scaling-stroke"
                    strokeLinecap="round"
                    animate={animate(2)}
                    transition={transition(theme.duration + 2, 2)}
                />
                <motion.path
                    d={waveLinePath(theme.top, 25, [18, -12, 16, -14, 8])}
                    fill="none"
                    stroke={theme.accent}
                    strokeOpacity="0.58"
                    strokeWidth="1.25"
                    vectorEffect="non-scaling-stroke"
                    strokeLinecap="round"
                    animate={animate(3)}
                    transition={transition(theme.duration + 8, 3)}
                />
            </svg>

            <svg className="absolute inset-x-0 bottom-0 h-[280px] w-full" viewBox="0 0 1440 300" preserveAspectRatio="none">
                <defs>
                    <linearGradient id={bottomGradient} x1="0" y1="1" x2="0" y2="0">
                        <stop offset="0%" stopColor={theme.primary} stopOpacity="0.24" />
                        <stop offset="62%" stopColor={theme.primary} stopOpacity="0.12" />
                        <stop offset="100%" stopColor={theme.primary} stopOpacity="0" />
                    </linearGradient>
                </defs>
                <motion.path
                    d={wavePath(theme.bottom, "bottom", 0)}
                    fill={`url(#${bottomGradient})`}
                    initial={false}
                    animate={animate(4)}
                    transition={transition(theme.duration + 3, 4)}
                />
                <motion.path
                    d={wavePath(theme.bottom, "bottom", 34)}
                    fill={theme.accent}
                    fillOpacity="0.075"
                    initial={false}
                    animate={animate(5)}
                    transition={transition(theme.duration + 9, 5)}
                />
                <motion.path
                    d={waveLinePath(theme.bottom, 8, [12, -14, 8, -12, 4])}
                    fill="none"
                    stroke={theme.primary}
                    strokeOpacity="0.44"
                    strokeWidth="1.5"
                    vectorEffect="non-scaling-stroke"
                    strokeLinecap="round"
                    animate={animate(6)}
                    transition={transition(theme.duration + 4, 6)}
                />
                <motion.path
                    d={waveLinePath(theme.bottom, 25, [-12, 18, -16, 14, -8])}
                    fill="none"
                    stroke={theme.accent}
                    strokeOpacity="0.58"
                    strokeWidth="1.25"
                    vectorEffect="non-scaling-stroke"
                    strokeLinecap="round"
                    animate={animate(7)}
                    transition={transition(theme.duration + 10, 7)}
                />
            </svg>
        </div>
    );
}
