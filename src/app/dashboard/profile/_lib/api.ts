import type { AuthUser } from "@/types/auth";
import { api } from "@/lib/axios";
import { ApiError } from "@/types/api";

export type Profile = {
    id: string;
    photo?: AuthUser["photo"];
    fullName: string;
    email: string;
    creditBalance: number | null;
};

type PasswordChange = { currentPassword: string; newPassword: string };
type ProfileField = "fullName" | keyof PasswordChange;

export const profileKey = (userId: string | undefined) => ["profile", userId] as const;

export async function fetchProfile(signal: AbortSignal) {
    const { data } = await api.get<Profile>("/api/profile", { signal });
    return data;
}

export async function updateFullName(fullName: string) {
    await api.patch("/api/profile", { fullName });
}

export async function changePassword(payload: PasswordChange) {
    await api.post("/api/profile/change-password", payload);
}

export function getFieldError(error: unknown, field: ProfileField) {
    if (!(error instanceof ApiError) || error.status !== 400) return undefined;
    const details = error.details as { errors?: Partial<Record<ProfileField, string[]>> } | undefined;
    return details?.errors?.[field]?.[0];
}
