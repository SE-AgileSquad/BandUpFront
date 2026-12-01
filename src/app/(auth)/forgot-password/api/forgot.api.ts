import { api } from "@/lib/axios";
import type {
    ForgotApi,
} from "../types";

export const forgotApi: ForgotApi = {
    async sendCode(payload) {
        await api.post("/api/auth/forgot-password", payload);
    },
    async resendCode(payload) {
        await api.post("/api/auth/forgot-password", payload);
    },
    async verifyCode(payload) {
        const { data } = await api.post<{ resetToken: string }>(
            "/api/auth/verify-reset-code",
            payload,
        );
        return data;
    },
    async reset(payload) {
        await api.post("/api/auth/reset-password", payload);
    },
};
