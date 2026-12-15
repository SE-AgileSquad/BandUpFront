"use client";

import { useTranslate } from "@/i18n/language";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { FieldInput, FormField } from "@/components/auth/form-field";
import { StatusNotice } from "@/components/auth/status-notice";
import { ROUTES } from "@/constants/routes";
import { ApiError } from "@/types/api";
import { useSendResetCodeMutation } from "../api/forgot.queries";
import { FORGOT_COPY, FORGOT_LIMITS } from "../constants/forgot";
import { useForgotFlow, useForgotFlowReady } from "../hooks/use-forgot-flow";
import { maskEmail } from "../lib/mask-email";
import { emailSchema, type EmailFormValues } from "../schemas/forgot.schema";

function currentTimeMs() {
    return Date.now();
}

function EmailFormFields() {
    const t = useTranslate();
    const router = useRouter();
    const sendCode = useSendResetCodeMutation();
    const [notice, setNotice] = useState<"rateLimited" | "general" | null>(null);

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitted },
    } = useForm<EmailFormValues>({
        resolver: zodResolver(emailSchema),
        mode: "onSubmit",
        reValidateMode: "onChange",
        defaultValues: { email: useForgotFlow.getState().email },
    });

    const hasErrors = Object.keys(errors).length > 0;
    const submitDisabled = sendCode.isPending || (isSubmitted && hasErrors);

    const onSubmit = handleSubmit(async (values) => {
        setNotice(null);
        const email = values.email.trim().toLowerCase();
        try {
            await sendCode.mutateAsync({ email });
            const now = currentTimeMs();
            useForgotFlow.getState().startChallenge(email, {
                maskedEmail: maskEmail(email),
                expiresAt: now + FORGOT_LIMITS.codeTtlMs,
                resendAvailableAt: now + FORGOT_LIMITS.resendCooldownMs,
                lockedUntil: null,
            });
            router.push(ROUTES.FORGOT_PASSWORD_VERIFY);
        } catch (error) {
            setNotice(error instanceof ApiError && error.status === 429 ? "rateLimited" : "general");
        }
    });

    const copy = FORGOT_COPY.email;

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
                    label={t(copy.label)}
                    helper={copy.helper}
                    error={errors.email?.message}
                >
                    <FieldInput
                        type="email"
                        inputMode="email"
                        placeholder={t(copy.placeholder)}
                        autoComplete="email"
                        {...register("email")}
                    />
                </FormField>

                {notice === "rateLimited" && (
                    <StatusNotice variant="error" title={t(copy.rateLimited.title)} description={t(copy.rateLimited.description)} />
                )}
                {notice === "general" && (
                    <StatusNotice variant="error" title={t(copy.generalError.title)} description={t(copy.generalError.description)} />
                )}

                <Button
                    type="submit"
                    variant="gradient"
                    size="default"
                    className="w-full"
                    disabled={submitDisabled}
                    aria-busy={sendCode.isPending}
                >
                    {sendCode.isPending ? <><Loader2 aria-hidden className="size-5 animate-spin" /> {t("Sending code…")}</> : t(copy.submit)}
                </Button>
            </form>

            <Link
                href={ROUTES.LOGIN}
                className="self-center rounded-sm text-[14px] leading-[21px] font-semibold text-primary outline-none hover:underline focus-visible:ring-2 focus-visible:ring-primary/25"
            >
                {t(copy.back)}
            </Link>
        </>
    );
}

export function EmailForm() {
    const ready = useForgotFlowReady();

    if (!ready) return <div aria-hidden className="min-h-[360px]" />;

    return <EmailFormFields />;
}
