"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import {
    queryKeys,
    usePromptsQuery,
    useSubmitEssayMutation,
} from "@/app/dashboard/writing/_shared/api/writing.queries";
import { WRITING_PATHS } from "@/app/dashboard/writing/_shared/constants/writing";
import { countWords, toPlainText } from "@/app/dashboard/writing/_shared/lib/word-count";
import { writingDraftStore } from "@/app/dashboard/writing/_shared/storage/draft-store";
import type { SubmissionStatusResponse } from "@/app/dashboard/writing/_shared/types";
import { useAuth } from "@/hooks/use-auth";
import { useWritingCredits } from "@/hooks/use-writing-credits";
import { authKeys, refreshAuth } from "@/lib/auth-api";
import { ApiError } from "@/types/api";
import type { AuthUser } from "@/types/auth";
import { EDITOR_LIMITS, type EditorPhase } from "../constants/editor";
import { counterState } from "../lib/counter-state";
import { buildLoginUrl } from "../lib/login-url";
import { parsePreview, previewPhase, previewText } from "../lib/preview";

const isNoCredits = (error: unknown) =>
    error instanceof ApiError &&
    (error.status === 402 || error.code === "INSUFFICIENT_CREDITS");

export function useEssayEditor(promptId: string) {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const queryClient = useQueryClient();
    const { user, isLoading: authLoading } = useAuth();
    const userId = user?.id ?? null;

    const preview = parsePreview(searchParams.get("preview"));
    const wantsConfirm = searchParams.get("confirm") === "1" && !preview;

    const prompts = usePromptsQuery();
    const credits = useWritingCredits();
    const submit = useSubmitEssayMutation();

    const [text, setText] = useState(() => (preview ? previewText(preview) : ""));
    const [phase, setPhase] = useState<EditorPhase>(() =>
        preview ? previewPhase(preview) : "editing",
    );
    const [restored, setRestored] = useState(Boolean(preview));
    const [serverNoCredits, setServerNoCredits] = useState(false);

    const submittingRef = useRef(false);
    const confirmHandled = useRef(false);
    const textRef = useRef(text);

    useEffect(() => {
        textRef.current = text;
    });

    const prompt = prompts.data?.find((item) => item.id === promptId) ?? null;
    const promptState: "pending" | "ready" | "missing" = prompts.isPending
        ? "pending"
        : prompt
            ? "ready"
            : "missing";

    const rawRemaining = credits.data ?? null;
    const remaining =
        preview === "no-credits"
            ? 0
            : preview === "submitting" && rawRemaining !== null
                ? Math.max(0, rawRemaining - 1)
                : rawRemaining;

    const wordCount = countWords(text);
    const inRange = wordCount >= EDITOR_LIMITS.minWords && wordCount <= EDITOR_LIMITS.maxWords;
    const noCredits = remaining === 0 || serverNoCredits;
    const canSubmit = inRange && remaining !== null && remaining > 0 && Boolean(prompt);
    const canOpenConfirm = canSubmit && phase === "editing";

    useEffect(() => {
        if (preview || restored || authLoading || !userId) return;
        const id = window.setTimeout(() => {
            const draft = writingDraftStore.get(userId, promptId);
            if (draft) setText(draft.text);
            setRestored(true);
        }, 0);
        return () => window.clearTimeout(id);
    }, [preview, restored, authLoading, userId, promptId]);

    useEffect(() => {
        if (preview || !restored || !userId || phase === "submitting") return;
        const id = window.setTimeout(
            () => writingDraftStore.save(userId, promptId, text),
            EDITOR_LIMITS.autosaveMs,
        );
        return () => window.clearTimeout(id);
    }, [preview, restored, userId, promptId, text, phase]);

    useEffect(() => {
        if (preview || !restored || !userId) return;
        const flush = () => {
            if (!submittingRef.current) {
                writingDraftStore.save(userId, promptId, textRef.current);
            }
        };
        window.addEventListener("pagehide", flush);
        return () => window.removeEventListener("pagehide", flush);
    }, [preview, restored, userId, promptId]);

    useEffect(() => {
        if (!wantsConfirm || !restored || remaining === null || confirmHandled.current) return;
        confirmHandled.current = true;
        router.replace(pathname);
        if (inRange && remaining > 0) {
            const id = window.setTimeout(() => setPhase("confirming"), 0);
            return () => window.clearTimeout(id);
        }
    }, [wantsConfirm, restored, remaining, inRange, pathname, router]);

    const confirmSubmit = useCallback(async () => {
        if (preview || submittingRef.current || !userId || !canSubmit) return;
        submittingRef.current = true;
        setPhase("submitting");

        const essay = textRef.current;
        const idempotencyKey = writingDraftStore.keyFor(userId, promptId, essay);

        const previous = queryClient.getQueryData<AuthUser | null>(authKeys.me);
        if (previous) {
            queryClient.setQueryData<AuthUser | null>(authKeys.me, (current) =>
                current
                    ? { ...current, creditBalance: Math.max(0, current.creditBalance - 1) }
                    : current,
            );
        }
        const rollback = () => {
            if (previous) queryClient.setQueryData(authKeys.me, previous);
        };

        try {
            const response = await submit.mutateAsync({
                promptId,
                essayText: toPlainText(essay),
                idempotencyKey,
            });

            writingDraftStore.remove(userId, promptId);
            queryClient.setQueryData<SubmissionStatusResponse>(
                queryKeys.submission(response.submissionId),
                {
                    submissionId: response.submissionId,
                    status: response.status,
                    submittedAt: response.submittedAt,
                    completedAt: null,
                    resultUrl: null,
                    failure: null,
                },
            );
            void queryClient.invalidateQueries({ queryKey: ["writing", "submissions"] });
            void refreshAuth(queryClient);
            router.replace(WRITING_PATHS.feedback(response.submissionId));
        } catch (error) {
            submittingRef.current = false;

            if (error instanceof ApiError && error.status === 401) {
                rollback();
                setPhase("sessionExpired");
                return;
            }
            if (isNoCredits(error)) {
                rollback();
                setServerNoCredits(true);
                void refreshAuth(queryClient);
                setPhase("editing");
                return;
            }
            void refreshAuth(queryClient);
            setPhase("uncertain");
        }
    }, [preview, userId, canSubmit, promptId, queryClient, submit, router]);

    return {
        prompt,
        promptState,
        retryPrompts: () => void prompts.refetch(),
        text,
        setText,
        wordCount,
        counter: counterState(wordCount),
        remaining,
        creditsError: credits.isError,
        noCredits,
        phase,
        canOpenConfirm,
        locked: phase === "submitting",
        openConfirm: () => {
            if (canOpenConfirm) setPhase("confirming");
        },
        closeDialog: () => setPhase("editing"),
        confirmSubmit,
        signIn: () => router.push(buildLoginUrl(pathname)),
    };
}
