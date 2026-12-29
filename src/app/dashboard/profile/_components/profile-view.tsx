"use client";

import { useTranslate } from "@/i18n/language";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowRight, LogOut, PenLine, UserRound } from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { FieldInput, FormField } from "@/components/auth/form-field";
import { PageTitle } from "@/components/dashboard/page-title";
import { Button } from "@/components/ui/button";
import { DASHBOARD_ROUTES, ROUTES } from "@/constants/routes";
import { useAuth } from "@/hooks/use-auth";
import { useLogout } from "@/hooks/use-logout";
import { authKeys } from "@/lib/auth-api";
import { markManualLogout } from "@/lib/axios";
import { cn } from "@/lib/utils";
import type { AuthUser } from "@/types/auth";
import { changePassword, fetchProfile, getFieldError, profileKey, updateFullName, type Profile } from "../_lib/api";
import { PasswordCard } from "./password-card";
import { ProfileHero } from "./profile-hero";
import {
    ProfileCard,
    ProfileNotice,
    ProfileSkeleton,
    profileButtonClass,
    profileOutlineClass,
    profileSubmitClass,
} from "./profile-ui";

const nameLimit = 60;

export function ProfileView() {
    const t = useTranslate();
    const { user } = useAuth();
    const query = useQuery({
        queryKey: profileKey(user?.id),
        queryFn: ({ signal }) => fetchProfile(signal),
        enabled: Boolean(user),
        retry: false,
    });

    return (
        <div className="mx-auto flex w-full max-w-[1120px] flex-col gap-4 lg:gap-6">
            {user ? (
                <ProfileHero fullName={query.data?.fullName ?? user.displayName} email={query.data?.email ?? user.email} />
            ) : <PageTitle title={t("Profile")} />}
            {query.data ? (
                <ProfileDetails key={query.data.id} profile={query.data} />
            ) : (
                <>
                    {query.isError && !query.isFetching ? (
                        <ProfileCard title={t("Profile unavailable")}>
                            <ProfileNotice tone="error">{t("We couldn’t load your profile. Please try again.")}</ProfileNotice>
                            <Button type="button" variant="outline" className={cn(profileButtonClass, profileOutlineClass)} onClick={() => void query.refetch()}>
                                {t("Try again")}
                            </Button>
                        </ProfileCard>
                    ) : <ProfileSkeleton />}
                </>
            )}
        </div>
    );
}

function ProfileDetails({ profile }: { profile: Profile }) {
    const t = useTranslate();
    const queryClient = useQueryClient();
    const logout = useLogout();
    const [draftName, setDraftName] = useState<string | null>(null);
    const [changingPassword, setChangingPassword] = useState(false);
    const save = useMutation({
        mutationFn: updateFullName,
        onSuccess: async (_, fullName) => {
            await Promise.all([
                queryClient.cancelQueries({ queryKey: profileKey(profile.id) }),
                queryClient.cancelQueries({ queryKey: authKeys.me }),
            ]);
            queryClient.setQueryData<Profile>(profileKey(profile.id), (current) =>
                current ? { ...current, fullName } : undefined,
            );
            queryClient.setQueryData<AuthUser | null>(authKeys.me, (user) =>
                user?.id === profile.id ? { ...user, displayName: fullName } : user,
            );
            setDraftName(null);
        },
    });
    const fullName = (draftName ?? profile.fullName).trim();
    const localNameError = draftName === null ? undefined
        : !fullName ? t("Full name is required.")
        : fullName.length > nameLimit ? t("Full name must be 60 characters or fewer.")
        : undefined;
    const nameError = localNameError ?? getFieldError(save.error, "fullName");
    const busy = save.isPending || changingPassword || logout.isPending;
    const canSave = !busy && !nameError && fullName !== profile.fullName;
    const { creditBalance } = profile;

    function submitName(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (canSave) save.mutate(fullName);
    }

    async function updatePassword(passwords: Parameters<typeof changePassword>[0]) {
        setChangingPassword(true);
        try {
            await changePassword(passwords);
            markManualLogout();
            queryClient.clear();
            window.location.replace(`${ROUTES.LOGIN}?reason=password-updated`);
        } catch (error) {
            setChangingPassword(false);
            throw error;
        }
    }

    return (
        <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)] lg:gap-6">
            <div className="grid gap-4 lg:gap-6">
                <ProfileCard title={t("Account")} icon={UserRound}>
                    {save.isSuccess && <ProfileNotice tone="success">{t("Changes saved")}</ProfileNotice>}
                    {save.isError && !nameError && (
                        <ProfileNotice tone="error">{t("We couldn’t save your changes. Please try again.")}</ProfileNotice>
                    )}
                    <form className="flex flex-col gap-4" onSubmit={submitName} aria-busy={save.isPending}>
                        <FormField label={t("Full name")} error={nameError}>
                            <FieldInput
                                name="fullName"
                                autoComplete="name"
                                dir="auto"
                                placeholder={t("Full name")}
                                required
                                className="bg-card"
                                value={draftName ?? profile.fullName}
                                readOnly={save.isPending}
                                onChange={(event) => {
                                    setDraftName(event.target.value);
                                    if (save.isError || save.isSuccess) save.reset();
                                }}
                            />
                        </FormField>
                        <FormField label={t("Email")} helper="Your sign-in email is read-only.">
                            <FieldInput type="email" value={profile.email} readOnly className="bg-primary-soft text-muted-foreground" />
                        </FormField>
                        <Button type="submit" className={cn(profileButtonClass, profileSubmitClass)} disabled={!canSave}>
                            {save.isPending ? t("Saving…") : t("Save changes")}
                        </Button>
                    </form>
                </ProfileCard>
                <PasswordCard blocked={save.isPending || logout.isPending} pending={changingPassword} updatePassword={updatePassword} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 lg:gap-6">
                <ProfileCard title={t("Writing credits")} icon={PenLine} className="bg-linear-to-br from-card to-primary-soft">
                    {creditBalance === null ? (
                        <p className="font-semibold">{t("Credits unavailable")}</p>
                    ) : (
                        <p className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                            <span className="text-4xl/none font-bold tracking-tight tabular-nums text-accent-foreground">{creditBalance.toLocaleString("en-US")}</span>
                            <span className="text-sm font-medium text-muted-foreground">{creditBalance === 1 ? t("credit left") : t("credits left")}</span>
                        </p>
                    )}
                    <Button asChild variant="outline" className="h-11 justify-between rounded-nav px-4 font-semibold text-accent-foreground">
                        <Link href={DASHBOARD_ROUTES.BILLING}>{t("View billing")} <ArrowRight aria-hidden /></Link>
                    </Button>
                </ProfileCard>
                <ProfileCard title={t("Session")} icon={LogOut} description={t("Sign out on this device.")}>
                    {logout.isError && <ProfileNotice tone="error">{t("We couldn’t sign you out. Please try again.")}</ProfileNotice>}
                    <Button
                        type="button"
                        variant="outline"
                        className={cn(profileButtonClass, profileOutlineClass)}
                        disabled={busy}
                        onClick={() => logout.mutate()}
                    >
                        {logout.isPending ? t("Signing out…") : t("Sign out")}
                    </Button>
                </ProfileCard>
            </div>
        </div>
    );
}
