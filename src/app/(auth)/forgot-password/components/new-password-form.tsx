"use client";

import { useTranslate } from "@/i18n/language";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/auth/form-field";
import { PasswordInput } from "@/components/auth/password-input";
import { StatusNotice } from "@/components/auth/status-notice";
import { ROUTES } from "@/constants/routes";
import { ApiError } from "@/types/api";
import { useResetPasswordMutation } from "../api/forgot.queries";
import { FORGOT_COPY } from "../constants/forgot";
import { useForgotFlow, useForgotFlowReady } from "../hooks/use-forgot-flow";
import { maskEmail } from "../lib/mask-email";
import { authKeys } from "@/lib/auth-api";
import {
    newPasswordSchema,
    type NewPasswordFormValues,
} from "../schemas/forgot.schema";

type Notice = "general" | "invalidToken" | null;

function readPasswordError(details: unknown) {
    const fieldErrors = (details as { fieldErrors?: Record<string, string | string[]> } | undefined)?.fieldErrors;
    const raw = fieldErrors?.newPassword;
    return Array.isArray(raw) ? raw[0] : raw;
}

function NewPasswordFields({ email, onLeave }: { email: string; onLeave: () => void }) {
    const t = useTranslate();
    const router = useRouter();
    const queryClient = useQueryClient();
    const resetPassword = useResetPasswordMutation();
    const [notice, setNotice] = useState<Notice>(null);

    const {
        register,
        handleSubmit,
        setError,
        clearErrors,
        trigger,
        getValues,
        formState: { errors, isSubmitted },
    } = useForm<NewPasswordFormValues>({
        resolver: zodResolver(newPasswordSchema),
        mode: "onSubmit",
        reValidateMode: "onChange",
        defaultValues: { newPassword: "", confirmPassword: "" },
    });

    const hasErrors = Object.keys(errors).length > 0;
    const resetToken = useForgotFlow((state) => state.resetToken);
    const submitDisabled = resetPassword.isPending || (isSubmitted && hasErrors);

    const onSubmit = handleSubmit(async (values) => {
        setNotice(null);
        try {
            if (!resetToken) throw new Error("Missing reset token");
            await resetPassword.mutateAsync({ resetToken, newPassword: values.newPassword });
            queryClient.setQueryData(authKeys.me, null);
            useForgotFlow.getState().complete(maskEmail(email));
            router.replace(ROUTES.FORGOT_PASSWORD_SUCCESS);
        } catch (error) {
            if (error instanceof ApiError && error.status === 422 && error.code === "INVALID_PASSWORD_RESET_TOKEN") {
                setNotice("invalidToken");
                return;
            }
            if (error instanceof ApiError && error.status === 422) {
                setError("newPassword", {
                    type: "server",
                    message: readPasswordError(error.details) ?? FORGOT_COPY.newPassword.passwordFallback,
                });
                return;
            }
            setNotice("general");
        }
    });

    const copy = FORGOT_COPY.newPassword;

    return (
        <>
            <form
                onSubmit={onSubmit}
                noValidate
                className="flex flex-col gap-[14px] lg:gap-[18px]"
            >
                <div className="flex flex-col gap-2">
                    <h1 className="text-auth-title">{t(copy.title)}</h1>
                    <p className="text-[15px] leading-[22px] text-muted-foreground">
                        {t(copy.subtitle)}
                    </p>
                </div>

                <FormField
                    label={t(copy.newLabel)}
                    helper={copy.newHelper}
                    error={errors.newPassword?.message}
                >
                    <PasswordInput
                        placeholder={t(copy.newPlaceholder)}
                        autoComplete="new-password"
                        {...register("newPassword", {
                            onChange: () => {
                                if (errors.newPassword?.type === "server") clearErrors("newPassword");
                                if (isSubmitted && getValues("confirmPassword")) {
                                    void trigger("confirmPassword");
                                }
                            },
                        })}
                    />
                </FormField>

                <FormField label={t(copy.confirmLabel)} error={errors.confirmPassword?.message}>
                    <PasswordInput autoComplete="new-password" {...register("confirmPassword")} />
                </FormField>

                {notice === "general" && (
                    <StatusNotice
                        variant="error"
                        title={t(FORGOT_COPY.email.generalError.title)}
                        description={t(FORGOT_COPY.email.generalError.description)}
                    />
                )}
                {notice === "invalidToken" && (
                    <>
                        <StatusNotice
                            variant="error"
                            title={t(FORGOT_COPY.newPassword.invalidTokenTitle)}
                            description={t(FORGOT_COPY.newPassword.invalidTokenDescription)}
                        />
                        <Link
                            href={ROUTES.FORGOT_PASSWORD}
                            onClick={() => {
                                onLeave();
                                useForgotFlow.getState().reset();
                            }}
                            className="self-center text-[14px] font-semibold text-primary hover:underline"
                        >
                            {t(FORGOT_COPY.newPassword.requestAnotherCode)}
                        </Link>
                    </>
                )}

                <Button
                    type="submit"
                    variant="gradient"
                    size="default"
                    className="w-full"
                    disabled={submitDisabled}
                    aria-busy={resetPassword.isPending}
                >
                    {resetPassword.isPending ? (
                        <>
                            <Loader2 aria-hidden className="size-5 animate-spin" />
                            {t(copy.saving)}
                        </>
                    ) : t(copy.submit)}
                </Button>
            </form>

            <Link
                href={ROUTES.LOGIN}
                onClick={() => {
                    onLeave();
                    useForgotFlow.getState().reset();
                }}
                className="self-center rounded-sm text-[14px] leading-[21px] font-semibold text-primary outline-none hover:underline focus-visible:ring-2 focus-visible:ring-primary/25"
            >
                {t(copy.back)}
            </Link>
        </>
    );
}

export function NewPasswordForm() {
    const router = useRouter();
    const ready = useForgotFlowReady();
    const email = useForgotFlow((state) => state.email);
    const resetToken = useForgotFlow((state) => state.resetToken);
    const challenge = useForgotFlow((state) => state.challenge);
    const leaving = useRef(false);

    useEffect(() => {
        if (ready && (!email || !resetToken) && !leaving.current) {
            router.replace(challenge ? ROUTES.FORGOT_PASSWORD_VERIFY : ROUTES.FORGOT_PASSWORD);
        }
    }, [ready, email, resetToken, challenge, router]);

    if (!ready || !email || !resetToken) return <div aria-hidden className="min-h-[360px]" />;

    return (
        <NewPasswordFields
            email={email}
            onLeave={() => {
                leaving.current = true;
            }}
        />
    );
}
