"use client";

import { useCallback, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Camera } from "lucide-react";
import { toast } from "sonner";
import { useTranslate } from "@/i18n/language";
import { useAuth } from "@/hooks/use-auth";
import { api } from "@/lib/axios";
import { authKeys } from "@/lib/auth-api";
import type { AuthUser } from "@/types/auth";
import { profileKey, type Profile } from "@/app/dashboard/profile/_lib/api";
import { Button } from "@/components/ui/button";

const endpoint = "/api/profile/photo";
const types = ["image/jpeg", "image/png", "image/webp"];

export function ProfilePhoto({ fallback, preview }: { fallback: string; preview?: File }) {
  const { user } = useAuth();
  const photo = useQuery({
    queryKey: ["profile-photo", user?.id, user?.photo?.id],
    enabled: !!user?.photo,
    queryFn: async ({ signal }) => (await api.get<Blob>(endpoint, { signal, responseType: "blob" })).data,
    staleTime: Infinity,
    retry: 1,
  });
  const blob = preview ?? photo.data;
  const [failed, setFailed] = useState<Blob>();
  const attach = useCallback((img: HTMLImageElement | null) => {
    if (!img || !blob) return;
    const url = URL.createObjectURL(blob);
    img.src = url;
    return () => URL.revokeObjectURL(url);
  }, [blob]);
  if (!blob || failed === blob) return <>{fallback}</>;
  // eslint-disable-next-line @next/next/no-img-element
  return <img ref={attach} alt="" onError={() => setFailed(blob)} className="size-full min-h-0 min-w-0 rounded-full object-cover" />;
}

export function ProfilePhotoEditor({ initials }: { initials: string }) {
  const t = useTranslate();
  const { user } = useAuth();
  const client = useQueryClient();
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File>();
  const [invalid, setInvalid] = useState(false);
  const [removing, setRemoving] = useState(false);
  const save = useMutation({
    mutationFn: async (selected?: File) => {
      if (!selected) {
        await api.delete(endpoint, { data: {} });
        return null;
      }
      const body = new FormData();
      body.append("file", selected);
      return (await api.post<NonNullable<AuthUser["photo"]>>(endpoint, body, {
        headers: { "Content-Type": false }, timeout: 45000,
      })).data;
    },
    onSuccess: async photo => {
      if (!user) return;
      const key = profileKey(user.id);
      await Promise.all([authKeys.me, key].map(queryKey => client.cancelQueries({ queryKey })));
      if (client.getQueryData<AuthUser | null>(authKeys.me)?.id !== user.id) return;
      client.setQueryData<AuthUser>(authKeys.me, current => current && { ...current, photo });
      client.setQueryData<Profile>(key, current => current && { ...current, photo });
      setFile(undefined);
      setRemoving(false);
      toast.success(t(photo ? "Photo saved." : "Photo removed."));
    },
  });
  return <div className="flex flex-wrap items-center gap-4">
    <span aria-hidden className="grid size-20 shrink-0 place-items-center overflow-hidden rounded-full bg-white/15 text-2xl font-semibold ring-2 ring-white/40">
      <ProfilePhoto fallback={initials} preview={file} />
    </span>
    <div className="min-w-0 flex-1 basis-48 space-y-2">
      <input hidden ref={input} type="file" accept={types.join(",")} onChange={event => {
        const next = event.target.files?.[0];
        event.target.value = "";
        if (!next) return;
        save.reset();
        const bad = !types.includes(next.type) || !next.size || next.size > 5 * 1024 * 1024;
        setInvalid(bad);
        setFile(bad ? undefined : next);
      }} />
      <div className="flex flex-wrap gap-2">
        {file || removing ? <>
          <Button variant={removing ? "destructive" : "secondary"} disabled={save.isPending} onClick={() => save.mutate(file)}>
            {save.isPending ? t("Saving…") : t(removing ? "Confirm removal" : "Save photo")}
          </Button>
          <Button variant="ghost" disabled={save.isPending} onClick={() => { setFile(undefined); setRemoving(false); save.reset(); }}>{t("Cancel")}</Button>
        </> : <>
          <Button variant="secondary" onClick={() => input.current?.click()}><Camera />{t(user?.photo ? "Change photo" : "Choose photo")}</Button>
          {user?.photo && <Button variant="ghost" onClick={() => { setInvalid(false); setRemoving(true); }}>{t("Remove photo")}</Button>}
        </>}
      </div>
      <p className="text-xs text-white/90">{removing ? t("Remove your profile photo?") : t("JPEG, PNG or WebP · up to 5 MB")}</p>
      {(invalid || save.isError) && <p role="alert" className="text-sm font-semibold">{t(invalid ? "Choose a supported file under 5 MB." : "Could not update your photo. Try again.")}</p>}
    </div>
  </div>;
}
