"use client";

import { useTranslate } from "@/i18n/language";

import { Check, Circle, LockKeyhole } from "lucide-react";
import { useState, type FormEvent } from "react";
import { FormField } from "@/components/auth/form-field";
import { PasswordInput } from "@/components/auth/password-input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ApiError } from "@/types/api";
import { getFieldError } from "../_lib/api";
import { ProfileCard, ProfileNotice, profileButtonClass, profileOutlineClass, profileSubmitClass } from "./profile-ui";

type PasswordCardProps = {
    blocked: boolean;
    pending: boolean;
    updatePassword: (passwords: { currentPassword: string; newPassword: string }) => Promise<void>;
};

export function PasswordCard({ blocked, pending, updatePassword }: PasswordCardProps) {
    const t = useTranslate();
    const [open, setOpen] = useState(false);

    return (
        <ProfileCard title={t("Password")} icon={LockKeyhole} description={t("Change the password you use to sign in.")}>
            {open ? (
                <PasswordForm blocked={blocked} pending={pending} updatePassword={updatePassword} close={() => setOpen(false)} />
            ) : (
                <Button type="button" variant="outline" className={cn(profileButtonClass, profileOutlineClass)} onClick={() => setOpen(true)}>
                    {t("Change password")}
                </Button>
            )}
        </ProfileCard>
    );
}

function PasswordForm({ blocked, pending, updatePassword, close }: PasswordCardProps & { close: () => void }) {
    const t = useTranslate();
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [currentError, setCurrentError] = useState<string>();
    const [newPasswordError, setNewPasswordError] = useState<string>();
    const [generalError, setGeneralError] = useState<string>();

    const requirements = [
        { label: "10–128 characters", met: newPassword.length >= 10 && newPassword.length <= 128 },
        { label: "At least one letter", met: /\p{L}/u.test(newPassword) },
        { label: "At least one number", met: /\p{Nd}/u.test(newPassword) },
    ];
    const reusedPassword = newPassword.length > 0 && newPassword === currentPassword;
    const newError = newPasswordError
        ?? (reusedPassword ? t("Choose a password different from your current password.") : undefined);
    const confirmationError = confirmPassword && newPassword !== confirmPassword
        ? t("The new passwords don’t match.")
        : undefined;
    const canSubmit = !blocked && !pending && currentPassword.length > 0
        && confirmPassword.length > 0 && !confirmationError
        && !currentError && !newError && requirements.every(({ met }) => met);

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!canSubmit) return;
        setGeneralError(undefined);
        try {
            await updatePassword({ currentPassword, newPassword });
        } catch (error) {
            const currentFieldError = getFieldError(error, "currentPassword");
            const newFieldError = getFieldError(error, "newPassword");
            setCurrentError(currentFieldError);
            setNewPasswordError(newFieldError);
            if (!currentFieldError && !newFieldError) {
                setGeneralError(error instanceof ApiError && error.status === 429
                    ? t("Too many attempts. Wait a minute before trying again.")
                    : t("We couldn’t update your password. Please try again."));
            }
        }
    }

    return (
        <form className="flex flex-col gap-4" onSubmit={submit} aria-busy={pending}>
            {generalError && <ProfileNotice tone="error">{t(generalError)}</ProfileNotice>}
            <FormField label={t("Current password")} error={currentError}>
                <PasswordInput
                    name="currentPassword"
                    autoComplete="current-password"
                    autoFocus
                    required
                    maxLength={128}
                    className="bg-card"
                    value={currentPassword}
                    readOnly={pending}
                    onChange={(event) => {
                        setCurrentPassword(event.target.value);
                        setCurrentError(undefined);
                    }}
                />
            </FormField>
            <FormField label={t("New password")} error={newError}>
                <PasswordInput
                    name="newPassword"
                    placeholder={t("New password")}
                    required
                    maxLength={128}
                    className="bg-card"
                    value={newPassword}
                    readOnly={pending}
                    onChange={(event) => {
                        setNewPassword(event.target.value);
                        setNewPasswordError(undefined);
                    }}
                />
            </FormField>
            <FormField label={t("Confirm new password")} error={confirmationError}>
                <PasswordInput
                    name="confirmPassword"
                    placeholder={t("Re-enter your new password")}
                    required
                    maxLength={128}
                    className="bg-card"
                    value={confirmPassword}
                    readOnly={pending}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                />
            </FormField>
            <ul aria-label={t("New password requirements")} className="flex flex-wrap gap-x-4 gap-y-2 rounded-nav bg-primary-soft px-4 py-3 text-xs text-muted-foreground">
                {requirements.map(({ label, met }) => {
                    const Icon = met ? Check : Circle;
                    return (
                        <li key={label} className={cn("flex items-center gap-2", met && "text-success")}>
                            <Icon aria-hidden className="size-3" />
                            <span className="sr-only">{met ? "Met. " : "Required. "}</span>
                            {t(label)}
                        </li>
                    );
                })}
            </ul>
            <div className="flex flex-wrap gap-2">
                <Button type="submit" className={cn(profileButtonClass, profileSubmitClass)} disabled={!canSubmit}>
                    {pending ? t("Updating…") : t("Update password")}
                </Button>
                <Button type="button" variant="ghost" className={profileButtonClass} disabled={pending} onClick={close}>
                    {t("Cancel")}
                </Button>
            </div>
        </form>
    );
}
