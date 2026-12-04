import { ApiError } from "@/types/api";
import {
    FORGOT_LIMITS,
    MOCK_EXPIRED_CODE,
    MOCK_REJECTED_PASSWORD,
    MOCK_VALID_CODE,
} from "../constants/forgot";
import type { ForgotApi, ForgotErrorCode } from "../types";

type MockChallenge = { wrongAttempts: number; lockedUntil: number | null };
type MockResetToken = { email: string; expiresAt: number; used: boolean };

const challenges = new Map<string, MockChallenge>();
const resetTokens = new Map<string, MockResetToken>();

const delay = (ms = 500) => new Promise((resolve) => setTimeout(resolve, ms));
const iso = (timestamp: number) => new Date(timestamp).toISOString();

function fail(
    status: number,
    code: ForgotErrorCode,
    extra: Record<string, unknown> = {},
): never {
    throw new ApiError(code, status, code, { code, ...extra });
}

function getChallenge(email: string) {
    let entry = challenges.get(email);
    if (!entry) {
        entry = { wrongAttempts: 0, lockedUntil: null };
        challenges.set(email, entry);
    }
    return entry;
}

export const forgotApi: ForgotApi = {
    async sendCode({ email }) {
        await delay();
        challenges.set(email, { wrongAttempts: 0, lockedUntil: null });
    },

    async resendCode({ email }) {
        await delay();
        challenges.set(email, { wrongAttempts: 0, lockedUntil: null });
    },

    async verifyCode({ email, code }) {
        await delay();
        const entry = getChallenge(email);

        if (entry.lockedUntil && entry.lockedUntil > Date.now()) {
            fail(429, "TOO_MANY_ATTEMPTS", { lockedUntil: iso(entry.lockedUntil) });
        }
        if (code === MOCK_EXPIRED_CODE) fail(410, "CODE_EXPIRED");
        if (code !== MOCK_VALID_CODE) {
            entry.wrongAttempts += 1;
            if (entry.wrongAttempts >= FORGOT_LIMITS.maxWrongAttempts) {
                entry.lockedUntil = Date.now() + FORGOT_LIMITS.lockMs;
                fail(429, "TOO_MANY_ATTEMPTS", { lockedUntil: iso(entry.lockedUntil) });
            }
            fail(422, "INVALID_PASSWORD_RESET_CODE", {
                attemptsRemaining: FORGOT_LIMITS.maxWrongAttempts - entry.wrongAttempts,
            });
        }

        const resetToken = `mock-reset-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
        resetTokens.set(resetToken, {
            email,
            expiresAt: Date.now() + 5 * 60_000,
            used: false,
        });
        return { resetToken };
    },

    async reset({ resetToken, newPassword }) {
        await delay();
        const entry = resetTokens.get(resetToken);
        if (!entry || entry.used || entry.expiresAt <= Date.now()) {
            fail(422, "INVALID_PASSWORD_RESET_TOKEN");
        }
        if (newPassword === MOCK_REJECTED_PASSWORD) {
            fail(422, "PASSWORD_REJECTED", {
                fieldErrors: {
                    newPassword: "Choose a password you haven’t used before.",
                },
            });
        }
        entry.used = true;
    },
};
