import type { OtpErrorCode } from "@/types/auth";

export type SendCodePayload = { email: string };
export type ResendCodePayload = { email: string };
export type VerifyResetCodePayload = { email: string; code: string };
export type VerifyResetCodeResponse = { resetToken: string };

export type ResetPayload = {
    resetToken: string;
    newPassword: string;
};

export type ForgotErrorCode =
    | "RATE_LIMITED"
    | "PASSWORD_REJECTED"
    | "INVALID_PASSWORD_RESET_CODE"
    | "INVALID_PASSWORD_RESET_TOKEN"
    | OtpErrorCode;

export type FieldErrors = Record<string, string | string[]>;

export type ForgotApi = {
    sendCode: (payload: SendCodePayload) => Promise<void>;
    resendCode: (payload: ResendCodePayload) => Promise<void>;
    verifyCode: (payload: VerifyResetCodePayload) => Promise<VerifyResetCodeResponse>;
    reset: (payload: ResetPayload) => Promise<void>;
};
