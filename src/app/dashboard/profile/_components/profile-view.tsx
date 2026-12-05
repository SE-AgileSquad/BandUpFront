"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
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
import {
    ProfileCard,
    ProfileIdentity,
    ProfileNotice,
    ProfileSkeleton,
    profileButtonClass,
    profileOutlineClass,
    profileSubmitClass,
} from "./profile-ui";

const nameLimit = 60;

export function ProfileView() {
    const { user } = useAuth();
    const query = useQuery({
        queryKey: profileKey(user?.id),
        queryFn: ({ signal }) => fetchProfile(signal),
        enabled: Boolean(user),
        retry: false,
    });

    return (
        <div className="mx-auto flex w-full max-w-[720px] flex-col gap-4 lg:gap-6">
            <PageTitle title="Profile" />
            {query.data ? (
                <ProfileDetails key={query.data.id} profile={query.data} />
            ) : (
                <>
                    {user && <ProfileIdentity fullName={user.displayName} email={user.email} />}
                    {query.isError && !query.isFetching ? (
                        <ProfileCard title="Profile unavailable">
                            <ProfileNotice tone="error">We couldn’t load your profile. Please try again.</ProfileNotice>
                            <Button type="button" variant="outline" className={cn(profileButtonClass, profileOutlineClass)} onClick={() => void query.refetch()}>
                                Try again
                            </Button>
                        </ProfileCard>
                    ) : <ProfileSkeleton />}
                </>
            )}
        </div>
    );
}

function ProfileDetails({ profile }: { profile: Profile }) {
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
        : !fullName ? "Full name is required."
        : fullName.length > nameLimit ? "Full name must be 60 characters or fewer."
        : undefined;
    const nameError = localNameError ?? getFieldError(save.error, "fullName");
    const busy = save.isPending || changingPassword || logout.isPending;
    const canSave = !busy && !nameError && fullName !== profile.fullName;
    const { creditBalance } = profile;
    const creditLabel = creditBalance === null
        ? "Credits unavailable"
        : `${creditBalance.toLocaleString("en-US")} ${creditBalance === 1 ? "credit" : "credits"} left`;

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
        <>
            {save.isSuccess && <ProfileNotice tone="success">Changes saved</ProfileNotice>}
            {save.isError && !nameError && (
                <ProfileNotice tone="error">We couldn’t save your changes. Please try again.</ProfileNotice>
            )}
            <ProfileIdentity fullName={profile.fullName} email={profile.email} />
            <ProfileCard title="Account">
                <form className="flex flex-col gap-4" onSubmit={submitName} aria-busy={save.isPending}>
                    <FormField label="Full name" error={nameError}>
                        <FieldInput
                            name="fullName"
                            autoComplete="name"
                            dir="auto"
                            placeholder="Full name"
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
                    <FormField label="Email">
                        <FieldInput type="email" value={profile.email} readOnly className="bg-primary-soft text-muted-foreground" />
                    </FormField>
                    <Button type="submit" className={cn(profileButtonClass, profileSubmitClass)} disabled={!canSave}>
                        {save.isPending ? "Saving…" : "Save changes"}
                    </Button>
                </form>
            </ProfileCard>
            <PasswordCard blocked={save.isPending || logout.isPending} pending={changingPassword} updatePassword={updatePassword} />
            <ProfileCard title="Writing credits">
                <p className="font-semibold">{creditLabel}</p>
                <Button asChild variant="link" className="h-auto self-start p-0 font-semibold text-accent-foreground">
                    <Link href={DASHBOARD_ROUTES.BILLING}>View billing <ArrowRight aria-hidden /></Link>
                </Button>
            </ProfileCard>
            {logout.isError && <ProfileNotice tone="error">We couldn’t sign you out. Please try again.</ProfileNotice>}
            <Button
                type="button"
                variant="outline"
                className={cn(profileButtonClass, profileOutlineClass, "bg-transparent")}
                disabled={busy}
                onClick={() => logout.mutate()}
            >
                {logout.isPending ? "Signing out…" : "Sign out"}
            </Button>
        </>
    );
}
