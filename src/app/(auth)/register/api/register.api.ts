import { api } from "@/lib/axios";
import type {
    RegisterApi,
    RegisterResponse,
    ResendResponse,
    VerifyResponse,
} from "../types";

export const registerApi: RegisterApi = {
    async register(payload) {
        const { data } = await api.post<RegisterResponse>("/api/auth/register", payload);
        return data;
    },
    async verify(payload) {
        const { data } = await api.post<VerifyResponse>("/api/auth/register/email/verify", payload);
        return data;
    },
    async resend(payload) {
        const { data } = await api.post<ResendResponse>("/api/auth/register/email/resend", payload);
        return data;
    },
};
