"use client";

import { useTranslate } from "@/i18n/language";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CaptchaField } from "@/components/auth/captcha-field";
import { FieldInput, FormField } from "@/components/auth/form-field";
import { StatusNotice } from "@/components/auth/status-notice";
import { ROUTES } from "@/constants/routes";
import { normalizeEmail } from "@/lib/email";
import { withParams } from "@/lib/safe-redirect";
import { ApiError } from "@/types/api";
import { useSendLoginCodeMutation } from "../api/login.queries";
import { LOGIN_COPY } from "../constants/login";
import { useLoginFlow } from "../hooks/use-login-flow";
import { emailLoginSchema, type EmailLoginValues } from "../schemas/login.schema";

export function EmailLoginForm({ next }: { next: string | null }) {
    const t = useTranslate();
    const router = useRouter();
    const mutation = useSendLoginCodeMutation();
    const [generalError, setGeneralError] = useState(false);

    const {
        register,
        control,
        handleSubmit,
        setError,
        setValue,
        formState: { errors, isSubmitted },
    } = useForm<EmailLoginValues>({
        resolver: zodResolver(emailLoginSchema),
        mode: "onSubmit",
        reValidateMode: "onChange",
        defaultValues: {
            email: useLoginFlow.getState().email,
            captchaToken: null,
        },
    });

    const emailField = register("email");

    const hasErrors = Object.keys(errors).length > 0;
    const submitDisabled = mutation.isPending || (isSubmitted && hasErrors);

    const onSubmit = handleSubmit(async (values) => {
        setGeneralError(false);

        const email = normalizeEmail(values.email);
        if (!email) {
            setError("email", { message: LOGIN_COPY.errors.email }, { shouldFocus: true });
            return;
        }

        try {
            const response = await mutation.mutateAsync({
                email,
                captchaToken: values.captchaToken ?? "",
            });

            useLoginFlow.getState().startChallenge(email, {
                verificationId: response.verificationId,
                maskedEmail: response.maskedEmail,
                expiresAt: Date.parse(response.expiresAt),
                resendAvailableAt: Date.parse(response.resendAvailableAt),
                lockedUntil: null,
            });
            router.push(withParams(ROUTES.LOGIN_VERIFY, { next }));
        } catch (error) {
            setValue("captchaToken", null);
            if (
                error instanceof ApiError &&
                error.status === 422 &&
                error.code === "CAPTCHA_INVALID"
            ) {
                setValue("captchaToken", null);
                setError("captchaToken", { type: "server", message: LOGIN_COPY.errors.captcha });
                return;
            }
            setGeneralError(true);
        }
    });

    const { fields } = LOGIN_COPY;

    return (
        <form
            onSubmit={onSubmit}
            noValidate
            className="flex flex-col gap-[14px] lg:gap-[18px]"
        >
            <FormField label={t(fields.email.label)} error={errors.email?.message}>
                <FieldInput
                    type="email"
                    inputMode="email"
                    placeholder={t(fields.email.placeholder)}
                    autoComplete="email"
                    {...emailField}
                    onChange={(event) => {
                        void emailField.onChange(event);
                        setGeneralError(false);
                        useLoginFlow.getState().setEmail(event.currentTarget.value);
                    }}
                />
            </FormField>

            <Controller
                control={control}
                name="captchaToken"
                render={({ field }) => (
                    <CaptchaField
                        ref={field.ref}
                        value={field.value}
                        onChange={(value) => {
                            setGeneralError(false);
                            field.onChange(value);
                        }}
                        error={errors.captchaToken?.message}
                    />
                )}
            />

            {generalError && (
                <StatusNotice
                    variant="error"
                    title={t(LOGIN_COPY.generalError.title)}
                    description={t(LOGIN_COPY.generalError.description)}
                />
            )}

            <Button
                type="submit"
                variant="gradient"
                size="default"
                className="w-full"
                disabled={submitDisabled}
                aria-busy={mutation.isPending}
            >
                {mutation.isPending ? (
                    <>
                        <Loader2 aria-hidden className="size-5 animate-spin" />
                    {t(LOGIN_COPY.sendingEmail)}
                    </>
                ) : (
                    t(LOGIN_COPY.submitEmail)
                )}
            </Button>
        </form>
    );
}
