"use client";

import { useTranslate } from "@/i18n/language";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CaptchaField } from "@/components/auth/captcha-field";
import { FieldInput, FormField } from "@/components/auth/form-field";
import { PasswordInput } from "@/components/auth/password-input";
import { StatusNotice } from "@/components/auth/status-notice";
import { ROUTES } from "@/constants/routes";
import { authKeys, fetchMe } from "@/lib/auth-api";
import { normalizeEmail } from "@/lib/email";
import { ApiError } from "@/types/api";
import { useLoginMutation } from "../api/login.queries";
import { LOGIN_COPY } from "../constants/login";
import { useLoginFlow } from "../hooks/use-login-flow";
import {
    passwordLoginSchema,
    type PasswordLoginValues,
} from "../schemas/login.schema";

type Notice = "invalid" | "general" | null;

export function PasswordLoginForm({ next }: { next: string | null }) {
    const t = useTranslate();
    const router = useRouter();
    const queryClient = useQueryClient();
    const mutation = useLoginMutation();
    const [notice, setNotice] = useState<Notice>(null);

    const {
        register,
        control,
        handleSubmit,
        setError,
        setValue,
        formState: { errors, isSubmitted },
    } = useForm<PasswordLoginValues>({
        resolver: zodResolver(passwordLoginSchema),
        mode: "onSubmit",
        reValidateMode: "onChange",
        defaultValues: {
            email: useLoginFlow.getState().email,
            password: "",
            captchaToken: null,
        },
    });

    const emailField = register("email");
    const passwordField = register("password");

    const hasErrors = Object.keys(errors).length > 0;
    const submitDisabled = mutation.isPending || (isSubmitted && hasErrors);

    const onSubmit = handleSubmit(async (values) => {
        setNotice(null);

        const email = normalizeEmail(values.email);
        if (!email) {
            setError("email", { message: LOGIN_COPY.errors.email }, { shouldFocus: true });
            return;
        }

        try {
            await mutation.mutateAsync({
                email,
                password: values.password,
                captchaToken: values.captchaToken ?? "",
            });
            const user = await fetchMe();
            if (!user) throw new Error("Signed-in account could not be loaded.");
            queryClient.setQueryData(authKeys.me, user);
            useLoginFlow.getState().reset();
            router.replace(next ?? ROUTES.DASHBOARD);
        } catch (error) {
            setValue("captchaToken", null);
            if (error instanceof ApiError) {
                if (error.status === 401) {
                    setNotice("invalid");
                    return;
                }
                if (error.status === 422 && error.code === "CAPTCHA_INVALID") {
                    setValue("captchaToken", null);
                    setError("captchaToken", { type: "server", message: LOGIN_COPY.errors.captcha });
                    return;
                }
            }
            setNotice("general");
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
                    autoComplete="username"
                    {...emailField}
                    onChange={(event) => {
                        void emailField.onChange(event);
                        setNotice(null);
                        useLoginFlow.getState().setEmail(event.currentTarget.value);
                    }}
                />
            </FormField>

            <div className="flex flex-col gap-2">
                <FormField label={t(fields.password.label)} error={errors.password?.message}>
                    <PasswordInput
                        placeholder={t(fields.password.placeholder)}
                        autoComplete="current-password"
                        {...passwordField}
                        onChange={(event) => {
                            void passwordField.onChange(event);
                            setNotice(null);
                        }}
                    />
                </FormField>
                <div className="flex justify-end">
                    <Link
                        href={ROUTES.FORGOT_PASSWORD}
                        className="rounded-sm text-[13px] leading-[1.4] font-semibold text-primary outline-none hover:underline focus-visible:ring-2 focus-visible:ring-primary/25"
                    >
                        {t(LOGIN_COPY.forgot)}
                    </Link>
                </div>
            </div>

            <Controller
                control={control}
                name="captchaToken"
                render={({ field }) => (
                    <CaptchaField
                        ref={field.ref}
                        value={field.value}
                        onChange={(value) => {
                            setNotice(null);
                            field.onChange(value);
                        }}
                        error={errors.captchaToken?.message}
                    />
                )}
            />

            {notice === "invalid" && (
                <StatusNotice
                    variant="error"
                    title={t(LOGIN_COPY.invalidCredentials.title)}
                    description={t(LOGIN_COPY.invalidCredentials.description)}
                />
            )}
            {notice === "general" && (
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
                        {t(LOGIN_COPY.submittingPassword)}
                    </>
                ) : (
                    t(LOGIN_COPY.submitPassword)
                )}
            </Button>
        </form>
    );
}
