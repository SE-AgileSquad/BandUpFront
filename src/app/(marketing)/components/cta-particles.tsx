"use client";

import { useEffect, useRef } from "react";
import styles from "./cta-particles.module.css";

type Point = { x: number; y: number };

export function CtaParticles() {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        const banner = canvas?.parentElement;
        const context = canvas?.getContext("2d");
        if (!canvas || !banner || !context) return;

        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        let width = 0;
        let height = 0;
        let frame = 0;
        let elapsed = 0;
        let lastFrame = 0;
        let pointer: Point | null = null;
        let pointerActive = false;
        let connectionProgress = 0;

        const resize = () => {
            const rect = banner.getBoundingClientRect();
            const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
            width = rect.width;
            height = rect.height;
            canvas.width = Math.round(width * pixelRatio);
            canvas.height = Math.round(height * pixelRatio);
            context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
        };

        const updatePointer = (event: PointerEvent) => {
            if (event.pointerType !== "mouse") return;
            const rect = banner.getBoundingClientRect();
            const nextPointer = { x: event.clientX - rect.left, y: event.clientY - rect.top };
            if (!pointerActive) pointer = nextPointer;
            else if (pointer) {
                pointer.x += (nextPointer.x - pointer.x) * 0.28;
                pointer.y += (nextPointer.y - pointer.y) * 0.28;
            }
            pointerActive = true;
        };

        const clearPointer = () => {
            pointerActive = false;
        };

        const draw = (time: number) => {
            const deltaTime = lastFrame ? Math.min(time - lastFrame, 32) : 0;
            if (!reduceMotion) elapsed += deltaTime;
            lastFrame = time;
            context.clearRect(0, 0, width, height);

            const direction = pointerActive ? 1 : -1;
            connectionProgress = reduceMotion
                ? (pointerActive ? 1 : 0)
                : Math.max(0, Math.min(1, connectionProgress + direction * deltaTime / 380));

            if (pointer && connectionProgress > 0) {
                const glowRadius = 190;
                const glow = context.createRadialGradient(
                    pointer.x,
                    pointer.y,
                    0,
                    pointer.x,
                    pointer.y,
                    glowRadius,
                );
                glow.addColorStop(0, `rgba(255,255,255,${0.17 * connectionProgress})`);
                glow.addColorStop(0.38, `rgba(255,255,255,${0.08 * connectionProgress})`);
                glow.addColorStop(1, "rgba(255,255,255,0)");
                context.fillStyle = glow;
                context.fillRect(
                    pointer.x - glowRadius,
                    pointer.y - glowRadius,
                    glowRadius * 2,
                    glowRadius * 2,
                );
            }

            const target = banner.querySelector<HTMLElement>("[data-particle-cta]");
            if (pointer && target && connectionProgress > 0) {
                const bannerRect = banner.getBoundingClientRect();
                const targetRect = target.getBoundingClientRect();
                const destination = {
                    x: targetRect.left + targetRect.width / 2 - bannerRect.left,
                    y: targetRect.top + targetRect.height / 2 - bannerRect.top,
                };
                const dx = destination.x - pointer.x;
                const dy = destination.y - pointer.y;
                const length = Math.hypot(dx, dy) || 1;
                const normalX = -dy / length;
                const normalY = dx / length;
                const count = Math.max(12, Math.min(34, Math.round(length / 18)));
                const progress = reduceMotion ? 0 : (elapsed * 0.00022) % 1;
                const visibleCount = Math.ceil(count * connectionProgress);
                const visibleDestination = {
                    x: pointer.x + dx * connectionProgress,
                    y: pointer.y + dy * connectionProgress,
                };

                context.beginPath();
                context.moveTo(pointer.x, pointer.y);
                context.lineTo(visibleDestination.x, visibleDestination.y);
                context.strokeStyle = `rgba(255,255,255,${0.18 * connectionProgress})`;
                context.lineWidth = 1;
                context.stroke();

                for (let index = 0; index < visibleCount; index += 1) {
                    const base = ((index / count + progress) % 1) * connectionProgress;
                    const wave = Math.sin(base * Math.PI * 8 + elapsed * 0.0015) * 3;
                    const x = pointer.x + dx * base + normalX * wave;
                    const y = pointer.y + dy * base + normalY * wave;
                    const radius = 1.2 + ((index * 7) % 5) * 0.28;
                    const alpha = 0.35 + (1 - base) * 0.55;

                    context.beginPath();
                    context.arc(x, y, radius, 0, Math.PI * 2);
                    context.fillStyle = `rgba(255,255,255,${alpha})`;
                    context.shadowColor = "rgba(255,255,255,0.7)";
                    context.shadowBlur = 7;
                    context.fill();
                }

                context.shadowBlur = 0;
                context.beginPath();
                context.arc(pointer.x, pointer.y, 3, 0, Math.PI * 2);
                context.arc(visibleDestination.x, visibleDestination.y, 3, 0, Math.PI * 2);
                context.fillStyle = `rgba(255,255,255,${0.9 * connectionProgress})`;
                context.fill();
            }

            frame = requestAnimationFrame(draw);
        };

        resize();
        const observer = new ResizeObserver(resize);
        observer.observe(banner);
        banner.addEventListener("pointermove", updatePointer);
        banner.addEventListener("pointerleave", clearPointer);
        frame = requestAnimationFrame(draw);

        return () => {
            cancelAnimationFrame(frame);
            observer.disconnect();
            banner.removeEventListener("pointermove", updatePointer);
            banner.removeEventListener("pointerleave", clearPointer);
        };
    }, []);

    return <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />;
}
