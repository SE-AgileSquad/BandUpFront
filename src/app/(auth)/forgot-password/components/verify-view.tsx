"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { OtpVerification } from "@/components/auth/otp-verification";
import { useOtpChallenge } from "@/hooks/use-otp-challenge";
import { ROUTES } from "@/constants/routes";
import type { OtpState } from "@/types/auth";
import {
    useResendResetCodeMutation,
    useVerifyResetCodeMutation,
} from "../api/forgot.queries";
import { FORGOT_COPY, FORGOT_LIMITS } from "../constants/forgot";
import {
    useForgotFlow,
    useForgotFlowReady,
    type ForgotChallenge,
} from "../hooks/use-forgot-flow";
import { maskEmail } from "../lib/mask-email";

const IDLE: OtpState = { kind: "idle" };
const MESSAGES = {
    verify: FORGOT_COPY.verify.verifyError,
    resend: FORGOT_COPY.verify.resendError,
};

function VerifyContent({ challenge, email, onLeave }: {
    challenge: ForgotChallenge;
    email: string;
    onLeave: () => void;
}) {
    const router = useRouter();
    const verify = useVerifyResetCodeMutation();
    const resend = useResendResetCodeMutation();
    const { updateTimers, setLockedUntil, setResetToken } = useForgotFlow.getState();
    const maskedTarget = challenge.maskedEmail || maskEmail(email);

    const otp = useOtpChallenge({
        challenge,
        verifyFn: (code) => verify.mutateAsync({ email, code }),
        resendFn: async () => {
            await resend.mutateAsync({ email });
            const now = Date.now();
            return {
                expiresAt: new Date(now + FORGOT_LIMITS.codeTtlMs).toISOString(),
                resendAvailableAt: new Date(now + FORGOT_LIMITS.resendCooldownMs).toISOString(),
            };
        },
        messages: MESSAGES,
        onLocked: setLockedUntil,
        onTimers: updateTimers,
        onSuccess: (result) => {
            setResetToken((result as { resetToken: string }).resetToken);
            onLeave();
            router.replace(ROUTES.FORGOT_PASSWORD_NEW);
        },
    });

    const succeeded = otp.state.kind === "success";

    return (
        <OtpVerification
            maskedEmail={maskedTarget}
            changeLabel={FORGOT_COPY.verify.changeLabel}
            changeNumberHref={ROUTES.FORGOT_PASSWORD}
            onChangeTarget={() => {
                useForgotFlow.getState().clearChallenge();
            }}
            codeLength={FORGOT_LIMITS.codeLength}
            state={succeeded ? IDLE : otp.state}
            resendAvailableAt={otp.resendAvailableAt}
            isVerifying={otp.isVerifying || succeeded}
            isResending={otp.isResending}
            notice={otp.notice}
            onVerify={otp.verify}
            onResend={otp.resend}
        />
    );
}

export function VerifyView() {
    const router = useRouter();
    const ready = useForgotFlowReady();
    const challenge = useForgotFlow((state) => state.challenge);
    const email = useForgotFlow((state) => state.email);
    const leaving = useRef(false);

    useEffect(() => {
        if (ready && !challenge && !leaving.current) router.replace(ROUTES.FORGOT_PASSWORD);
    }, [ready, challenge, router]);

    if (!ready || !challenge || !email) {
        return <div aria-hidden className="min-h-[420px]" />;
    }

    return (
        <VerifyContent
            challenge={challenge}
            email={email}
            onLeave={() => {
                leaving.current = true;
            }}
        />
    );
}
